"""Git-индексер: клонирует репозитории, нарезает файлы на чанки, кладёт в Qdrant.

Одна и та же функция sync_once() вызывается из watcher-потока (раз в
GIT_POLL_SECONDS), из POST /index и из MCP-инструмента trigger_sync — поэтому
поведение при ручной и автоматической синхронизации идентично.

Отличия от версии 1.2 (исправленные дефекты данных):
 - стабильный id точки (uuid5 от source+путь+номер чанка) -> повторная индексация
   перезаписывает чанк, а не создаёт дубль;
 - дедупликация одинаковых чанков внутри файла;
 - чанки, состоящие только из frontmatter/заголовков, не индексируются;
 - payload.model всегда соответствует реальной модели;
 - при изменении модели или размерности коллекция пересоздаётся целиком;
 - точки удалённых/переименованных файлов вычищаются.
"""

import hashlib
import json
import logging
import os
import re
import shutil
import subprocess
import threading
import time
import uuid

log = logging.getLogger("rag.indexer")

# ---------- конфигурация ----------
QDRANT_URL = os.getenv("QDRANT_URL", "http://qdrant:6333")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY", "")
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "intfloat/multilingual-e5-small")
COLLECTION_NAME = os.getenv("COLLECTION_NAME", "tamir_knowledge")
SYNC_PATH = os.getenv("SYNC_PATH", "/app/sync_config.json")
SOURCES_DIR = os.getenv("SOURCES_DIR", "/data/sources")
STATE_DIR = os.getenv("STATE_DIR", "/app/state")
STATUS_FILE = os.path.join(STATE_DIR, "status.json")
GIT_POLL_SECONDS = int(os.getenv("GIT_POLL_SECONDS", "300"))
CHUNK_CHARS = int(os.getenv("CHUNK_CHARS", "1200"))
CHUNK_OVERLAP = int(os.getenv("CHUNK_OVERLAP", "150"))
MAX_FILE_BYTES = int(os.getenv("MAX_FILE_BYTES", "200000"))
EMBED_BATCH = int(os.getenv("EMBED_BATCH", "32"))
CHUNK_PREFIX_QUERIES = os.getenv("CHUNK_PREFIX_QUERIES", "true").lower() in ("1", "true", "yes")
PREVIEW_CHARS = int(os.getenv("PREVIEW_CHARS", "300"))
GIT_SSH_CMD = os.getenv("GIT_SSH_CMD", "ssh -o StrictHostKeyChecking=accept-new -i /root/.ssh/deploy_key")

TEXT_EXT = {".md", ".rst", ".txt"}
CODE_EXT = {
    ".py", ".java", ".kt", ".go", ".js", ".jsx", ".ts", ".tsx", ".vue",
    ".sql", ".yaml", ".yml", ".json", ".gradle", ".xml", ".sh", ".rs", ".cs", ".swift",
}
INDEX_EXT = TEXT_EXT | CODE_EXT
SKIP_DIRS = {".git", "node_modules", "__pycache__", ".venv", "venv", "build", "dist", ".idea", ".gradle"}
DEFAULT_EXCLUDE = [
    ".env", "secret", "credential", "password", "token", "apikey", "private_key",
    "id_rsa", "id_ed25519", "credentials", "secrets/",
]
FRONTMATTER = re.compile(r"\A---\r?\n.*?\r?\n---\r?\n?", re.S)

sync_lock = threading.Lock()
status = {
    "running": False,
    "in_progress": False,
    "started_at": None,
    "finished_at": None,
    "last_result": None,
    "last_error": None,
    "sources": {},
    "model": EMBEDDING_MODEL,
    "poll_seconds": GIT_POLL_SECONDS,
    "next_sync_at": None,
}
status_lock = threading.Lock()

_model = None
_qdrant = None


def load_sources() -> list:
    with open(SYNC_PATH, encoding="utf-8") as f:
        cfg = json.load(f)
    return cfg.get("sources", [])


def set_status(**kw):
    with status_lock:
        status.update(kw)


def save_status():
    with status_lock:
        snapshot = json.loads(json.dumps(status))
    tmp = STATUS_FILE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(snapshot, f, ensure_ascii=False, indent=2)
    os.replace(tmp, STATUS_FILE)


def get_model():
    global _model
    if _model is None:
        from fastembed import TextEmbedding

        log.info("Загружаю модель %s", EMBEDDING_MODEL)
        _model = TextEmbedding(model_name=EMBEDDING_MODEL)
        log.info("Модель готова")
    return _model


def embed(texts):
    model = get_model()
    if CHUNK_PREFIX_QUERIES:
        texts = ["passage: " + t for t in texts]
    return [list(v) for v in model.embed(texts, batch_size=EMBED_BATCH)]


def get_qdrant():
    global _qdrant
    if _qdrant is None:
        from qdrant_client import QdrantClient

        _qdrant = QdrantClient(url=QDRANT_URL, api_key=QDRANT_API_KEY or None, timeout=60)
    return _qdrant


# ---------- git ----------
def run_git(args, cwd=None, timeout=600):
    env = dict(os.environ, GIT_SSH_COMMAND=GIT_SSH_CMD)
    return subprocess.run(["git"] + args, cwd=cwd, env=env, timeout=timeout,
                          capture_output=True, text=True)


def ensure_repo(src: dict) -> str:
    """Клонирует или обновляет репозиторий, возвращает короткий HEAD."""
    name = src["name"]
    repo = src["repo"]
    branch = src.get("branch", "main")
    dest = os.path.join(SOURCES_DIR, name)
    key = src.get("ssh_key")

    if os.path.isdir(os.path.join(dest, ".git")):
        r = run_git(["fetch", "--depth", "1", "origin", branch], cwd=dest, timeout=180)
        if r.returncode != 0:
            log.warning("fetch %s: %s", name, r.stderr.strip()[:300])
            r = run_git(["fetch", "--depth", "1", "origin", branch], cwd=dest, timeout=180)
            if r.returncode != 0:
                raise RuntimeError(f"fetch failed for {name}: {r.stderr.strip()[:300]}")
        run_git(["checkout", "-f", f"origin/{branch}"], cwd=dest, timeout=120)
    else:
        if os.path.isdir(dest):
            shutil.rmtree(dest)
        os.makedirs(SOURCES_DIR, exist_ok=True)
        args = ["clone", "--depth", "1", "--branch", branch, repo, dest]
        r = run_git(args, timeout=900)
        if r.returncode != 0:
            raise RuntimeError(f"clone failed for {name}: {r.stderr.strip()[:300]}")

    head = run_git(["rev-parse", "HEAD"], cwd=dest).stdout.strip()
    return head[:10] if head else "unknown"


# ---------- разбор файлов ----------
def split_blocks(text: str) -> list:
    return [b for b in re.split(r"\n\s*\n", text) if b.strip()]


def chunk_text(text: str) -> list:
    """Короткий файл -> один чанк, иначе блоки с перекрытием."""
    text = text.replace("\r\n", "\n").strip()
    if not text:
        return []
    if len(text) <= CHUNK_CHARS:
        return [text]

    blocks = split_blocks(text)
    chunks, cur, cur_len = [], [], 0
    for b in blocks:
        if len(b) > CHUNK_CHARS:
            if cur:
                chunks.append("\n\n".join(cur).strip())
                cur, cur_len = [], 0
            for i in range(0, len(b), CHUNK_CHARS - CHUNK_OVERLAP):
                piece = b[i:i + CHUNK_CHARS].strip()
                if piece:
                    chunks.append(piece)
            continue
        if cur_len + len(b) > CHUNK_CHARS and cur:
            chunks.append("\n\n".join(cur).strip())
            tail = cur[-2:] if len(cur) > 2 else cur[:-1]
            cur = list(tail)
            cur_len = sum(len(x) for x in cur)
        cur.append(b)
        cur_len += len(b)
    if cur:
        chunks.append("\n\n".join(cur).strip())

    # отсечь чанки без смысла (только frontmatter/заголовки/маркдаун-шум)
    useful = []
    for c in chunks:
        body = FRONTMATTER.sub("", c)
        body = re.sub(r"^#{1,6}\s.*$", "", body, flags=re.M).strip()
        if len(body) < 40:
            continue
        useful.append(c)
    if not useful and chunks:
        useful = [chunks[0]]

    # дедупликация полностью одинаковых чанков
    seen, unique = set(), []
    for c in useful:
        h = hashlib.md5(c.encode("utf-8")).hexdigest()
        if h in seen:
            continue
        seen.add(h)
        unique.append(c)
    return unique


def extract_code(text: str) -> str:
    """Для кода — строки комментариев (в них смысл)."""
    lines = []
    for line in text.splitlines():
        s = line.strip()
        if s.startswith("#") and not s.startswith("#!"):
            lines.append(s.lstrip("# ").rstrip())
        elif s.startswith("//") or s.startswith("/*") or s.startswith("*"):
            lines.append(s.lstrip("/* ").rstrip("*/ ").rstrip())
    body = "\n".join(lines).strip()
    return body if len(body) >= 40 else text.strip()


def iter_files(dest: str, src: dict):
    roots = src.get("paths") or [""]
    exclude = list(DEFAULT_EXCLUDE) + list(src.get("exclude") or [])
    for rel_root in roots:
        root = os.path.join(dest, rel_root) if rel_root else dest
        if not os.path.isdir(root):
            continue
        for dirpath, dirnames, filenames in os.walk(root):
            dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
            for fn in filenames:
                full = os.path.join(dirpath, fn)
                rel = os.path.relpath(full, dest).replace("\\", "/")
                ext = os.path.splitext(fn)[1].lower()
                if ext not in INDEX_EXT:
                    continue
                low = rel.lower()
                if any(p in low for p in exclude):
                    continue
                if os.path.getsize(full) > MAX_FILE_BYTES:
                    continue
                yield rel, full


def point_id(source: str, page_path: str, idx: int) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"{source}|{page_path}|{idx}"))


def page_url(src: dict, rel: str, commit: str) -> str:
    repo = src["repo"]
    m = re.match(r"git@github\.com:([^/]+)/([^.]+)\.git", repo)
    if not m:
        return ""
    owner, name = m.group(1), m.group(2)
    return f"https://github.com/{owner}/{name}/blob/{commit or src.get('branch', 'main')}/{rel}"


# ---------- коллекция ----------
def ensure_collection(client, dim: int):
    from qdrant_client import models as qm

    info = None
    try:
        info = client.get_collection(COLLECTION_NAME)
    except Exception:  # noqa: BLE001
        info = None
    if info is not None and info.vector_size != dim:
        log.warning("Размерность %s != %s — пересоздаю коллекцию", info.vector_size, dim)
        client.delete_collection(COLLECTION_NAME)
        info = None
    if info is None:
        client.create_collection(
            collection_name=COLLECTION_NAME,
            vectors=qm.VectorParams(size=dim, distance=qm.Distance.COSINE),
        )
        for key in ("source", "project", "page_path", "commit",
                    "source_type", "doc_type", "language"):
            try:
                client.create_payload_index(COLLECTION_NAME, field_name=key,
                                            field_schema=qm.KeywordIndexType)
            except Exception as e:  # noqa: BLE001
                log.debug("index %s: %s", key, e)
        log.info("Создана коллекция %s dim=%d", COLLECTION_NAME, dim)


# ---------- основная процедура ----------
def sync_once(reason: str = "poll") -> dict:
    if not sync_lock.acquire(blocking=False):
        set_status(last_result="already_running")
        save_status()
        return {"status": "already_running"}

    started = time.time()
    set_status(in_progress=True, started_at=time.strftime("%Y-%m-%dT%H:%M:%S"),
               last_result="running", last_error=None)
    save_status()
    report = {"reason": reason, "sources": {}, "indexed": 0, "unchanged": 0}
    try:
        client = get_qdrant()
        vectors = embed(["размерность"])
        dim = len(vectors[0])
        ensure_collection(client, dim)
        model_sig = f"{EMBEDDING_MODEL}@{dim}"

        for src in load_sources():
            name = src["name"]
            entry = {"status": "error", "indexed": 0, "unchanged": 0, "removed": 0, "seconds": 0}
            t0 = time.time()
            try:
                entry.update(sync_source(client, src, model_sig))
                entry["status"] = "ok"
                report["indexed"] += entry["indexed"]
                report["unchanged"] += entry["unchanged"]
            except Exception as e:  # noqa: BLE001
                entry["error"] = str(e)[:500]
                log.exception("source %s", name)
                report["last_error"] = str(e)[:500]
            entry["seconds"] = round(time.time() - t0, 1)
            report["sources"][name] = entry
            with status_lock:
                status["sources"][name] = entry
            save_status()

        report["total_indexed"] = sum(s["indexed"] for s in report["sources"].values())
        ok = all(s["status"] == "ok" for s in report["sources"].values())
        set_status(
            last_result="ok" if ok else "partial",
            finished_at=time.strftime("%Y-%m-%dT%H:%M:%S"),
            last_error=report.get("last_error"),
            last_report=report,
        )
    except Exception as e:  # noqa: BLE001
        log.exception("sync")
        report["last_error"] = str(e)[:500]
        set_status(last_result="error", last_error=str(e)[:500],
                   finished_at=time.strftime("%Y-%m-%dT%H:%M:%S"))
    finally:
        set_status(in_progress=False, next_sync_at=time.strftime(
            "%Y-%m-%dT%H:%M:%S", time.localtime(time.time() + GIT_POLL_SECONDS)))
        save_status()
        report["seconds"] = round(time.time() - started, 1)
        log.info("sync %s за %.1f с: %s", reason, report["seconds"],
                 {k: v["indexed"] for k, v in report["sources"].items()})
    return report


def sync_source(client, src: dict, model_sig: str) -> dict:
    """Полная синхронизация одного источника. Возвращает счётчики."""
    from qdrant_client import models as qm

    name = src["name"]
    project = src.get("project", name)
    commit = ensure_repo(src)
    dest = os.path.join(SOURCES_DIR, name)

    # что сейчас лежит в базе по этому источнику
    existing = {}
    offset = None
    while True:
        pts, offset = client.scroll(
            collection_name=COLLECTION_NAME,
            scroll_filter=qm.Filter(must=[qm.FieldCondition(key="source", match=qm.MatchValue(value=name))]),
            limit=256, offset=offset, with_payload=["page_path", "commit", "chunk_index", "model"],
            with_vector=False,
        )
        for p in pts:
            pl = p.payload or {}
            existing.setdefault(pl.get("page_path"), []).append((p.id, pl.get("commit"), pl.get("model")))
        if offset is None:
            break

    current_paths = set()
    indexed = 0
    unchanged = 0
    for rel, full in iter_files(dest, src):
        current_paths.add(rel)
        try:
            with open(full, encoding="utf-8") as f:
                raw = f.read()
        except (UnicodeDecodeError, OSError):
            continue
        text = raw if os.path.splitext(full)[1].lower() not in CODE_EXT else extract_code(raw)
        chunks = chunk_text(text)
        if not chunks:
            continue

        old = existing.get(rel, [])
        if len(old) == len(chunks) and all(c == commit and m == model_sig for (_, c, m) in old):
            unchanged += len(chunks)
            continue

        title = rel.rsplit("/", 1)[-1]
        now = time.strftime("%Y-%m-%dT%H:%M:%S")
        vecs = embed(chunks)
        pts = [
            qm.PointStruct(
                id=point_id(name, rel, i),
                vector=v,
                payload={
                    "text": c,
                    "preview": c[:PREVIEW_CHARS],
                    "source": name,
                    "project": project,
                    "page_path": rel,
                    "title": title,
                    "url": page_url(src, rel, commit),
                    "commit": commit,
                    "chunk_index": i,
                    "total_chunks": len(chunks),
                    "indexed_at": now,
                    "model": model_sig,
                },
            )
            for i, (c, v) in enumerate(zip(chunks, vecs))
        ]
        client.upsert(collection_name=COLLECTION_NAME, points=pts, wait=True)
        indexed += len(pts)

    # вычистить файлы, которых больше нет в репозитории
    removed = 0
    stale_paths = [p for p in existing if p not in current_paths]
    if stale_paths:
        for p in stale_paths:
            client.delete(
                collection_name=COLLECTION_NAME,
                points_selector=qm.FilterSelector(
                    filter=qm.Filter(must=[
                        qm.FieldCondition(key="source", match=qm.MatchValue(value=name)),
                        qm.FieldCondition(key="page_path", match=qm.MatchValue(value=p)),
                    ])
                ),
                wait=True,
            )
            removed += 1
        log.info("%s: удалено файлов: %d", name, removed)

    return {"indexed": indexed, "unchanged": unchanged, "removed": removed,
            "commit": commit, "files": len(current_paths)}


def watcher():
    """Фоновый цикл: синхронизация каждые GIT_POLL_SECONDS."""
    while True:
        time.sleep(GIT_POLL_SECONDS)
        try:
            sync_once(reason="poll")
        except Exception:  # noqa: BLE001
            log.exception("watcher")
