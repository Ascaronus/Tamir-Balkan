"""RAG-service backend: поиск по векторной базе Qdrant.

Только retrieval: эмбеддинги (FastEmbed, CPU) + поиск. Никакой генерации.
"""

import logging
import os
import re
import threading
import time

from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

log = logging.getLogger("rag.backend")

QDRANT_URL = os.getenv("QDRANT_URL", "http://qdrant:6333")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY", "")
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "intfloat/multilingual-e5-small")
COLLECTION_NAME = os.getenv("COLLECTION_NAME", "tamir_knowledge")
RAG_API_KEY = os.getenv("RAG_API_KEY", "")
CHUNK_PREFIX_QUERIES = os.getenv("CHUNK_PREFIX_QUERIES", "true").lower() in ("1", "true", "yes")
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")

logging.basicConfig(level=getattr(logging, LOG_LEVEL.upper(), logging.INFO),
                    format="%(asctime)s %(levelname)s %(name)s: %(message)s")

# Точность замера времени ответа: статистика вызовов модели.
_emb_calls = 0
_emb_chars = 0
_emb_seconds = 0.0
_emb_lock = threading.Lock()

_model = None
_model_lock = threading.Lock()
_qdrant = None


def get_model():
    """Ленивая инициализация FastEmbed (модель грузится ~10-20 с)."""
    global _model
    if _model is None:
        with _model_lock:
            if _model is None:
                from fastembed import TextEmbedding

                log.info("Загружаю модель %s", EMBEDDING_MODEL)
                t0 = time.time()
                _model = TextEmbedding(model_name=EMBEDDING_MODEL)
                log.info("Модель готова за %.1f с", time.time() - t0)
    return _model


def embed(texts):
    """Эмбеддинги с замером времени. e5 требует префиксы query:/passage:."""
    global _emb_calls, _emb_chars, _emb_seconds
    model = get_model()
    if CHUNK_PREFIX_QUERIES:
        texts = ["query: " + t for t in texts]
    t0 = time.time()
    vecs = [list(v) for v in model.embed(texts)]
    dt = time.time() - t0
    with _emb_lock:
        _emb_calls += 1
        _emb_chars += sum(len(t) for t in texts)
        _emb_seconds += dt
    log.debug("embed: %d текстов за %.3f с", len(texts), dt)
    return vecs


def get_qdrant():
    global _qdrant
    if _qdrant is None:
        from qdrant_client import QdrantClient

        _qdrant = QdrantClient(url=QDRANT_URL, api_key=QDRANT_API_KEY or None, timeout=30)
    return _qdrant


app = FastAPI(
    title="TAMIR RAG-service",
    description="Поиск по документации продуктов TAMIR (только retrieval, без генерации).",
    version="1.3.0",
)


def require_key(x_api_key: str = Header(default="")):
    if not RAG_API_KEY:
        return
    if x_api_key != RAG_API_KEY:
        raise HTTPException(status_code=401, detail="Нет ключа или ключ неверный")


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=4000)
    limit: int = Field(10, ge=1, le=100)
    project: str | None = None
    source: str | None = None
    path_contains: str | None = None


@app.get("/health")
def health():
    try:
        info = get_qdrant().get_collection(COLLECTION_NAME)
        return {
            "status": "ok",
            "qdrant": "ok",
            "model": EMBEDDING_MODEL,
            "dim": info.vector_size,
            "points": info.points_count,
        }
    except Exception as e:  # noqa: BLE001
        raise HTTPException(status_code=503, detail=f"Qdrant недоступен: {e}") from e


@app.get("/stats", dependencies=[Depends(require_key)])
def stats():
    with _emb_lock:
        calls, chars, seconds = _emb_calls, _emb_chars, _emb_seconds
    return {
        "model": EMBEDDING_MODEL,
        "prefix_queries": CHUNK_PREFIX_QUERIES,
        "embed_calls": calls,
        "embed_chars": chars,
        "embed_seconds": round(seconds, 3),
        "chars_per_second": round(chars / seconds) if seconds > 0 else None,
    }


@app.post("/search", dependencies=[Depends(require_key)])
def search(req: SearchRequest):
    from qdrant_client import models as qm

    t0 = time.time()
    qvec = embed([req.query])[0]
    embed_ms = round((time.time() - t0) * 1000)

    must = []
    if req.project:
        must.append(qm.FieldCondition(key="project", match=qm.MatchValue(value=req.project)))
    if req.source:
        must.append(qm.FieldCondition(key="source", match=qm.MatchValue(value=req.source)))
    flt = qm.Filter(must=must) if must else None

    res = get_qdrant().search(
        collection_name=COLLECTION_NAME,
        query_vector=qvec,
        limit=req.limit,
        query_filter=flt,
        with_payload=True,
    )

    out = []
    seen = set()
    for hit in res:
        p = hit.payload or {}
        text = p.get("text", "")
        # защита от дублей: один и тот же текст не должен занимать несколько мест
        fp = (p.get("page_path", ""), text[:120])
        if fp in seen:
            continue
        seen.add(fp)
        out.append({
            "score": round(hit.score, 4),
            "text": text,
            "source": p.get("source"),
            "project": p.get("project"),
            "page_path": p.get("page_path"),
            "url": p.get("url"),
            "commit": p.get("commit"),
            "indexed_at": p.get("indexed_at"),
            "chunk_index": p.get("chunk_index"),
            "total_chunks": p.get("total_chunks"),
        })

    return {
        "query": req.query,
        "results": out,
        "took_ms": round((time.time() - t0) * 1000),
        "embed_ms": embed_ms,
    }


class SearchBatchRequest(BaseModel):
    queries: list[str] = Field(..., min_length=1, max_length=50)
    limit: int = Field(5, ge=1, le=50)


@app.post("/search/batch", dependencies=[Depends(require_key)])
def search_batch(req: SearchBatchRequest):
    qvecs = embed(req.queries)
    from qdrant_client import models as qm

    out = []
    for q, qv in zip(req.queries, qvecs):
        res = get_qdrant().search(
            collection_name=COLLECTION_NAME, query_vector=qv, limit=req.limit, with_payload=True
        )
        out.append({
            "query": q,
            "results": [
                {"score": round(h.score, 4), "text": h.payload.get("text", ""),
                 "page_path": h.payload.get("page_path"), "url": h.payload.get("url")}
                for h in res
            ],
        })
    return {"results": out}


@app.get("/documents/{doc_id:path}", dependencies=[Depends(require_key)])
def get_document(doc_id: str):
    """Все чанки документа по пути (page_path)."""
    from qdrant_client import models as qm

    scroll_filter = qm.Filter(must=[qm.FieldCondition(key="page_path", match=qm.MatchValue(value=doc_id))])
    res = get_qdrant().scroll(
        collection_name=COLLECTION_NAME,
        scroll_filter=scroll_filter,
        limit=100,
        with_payload=True,
    )
    points = res[0]
    if not points:
        raise HTTPException(status_code=404, detail=f"Документ не найден: {doc_id}")
    chunks = sorted(points, key=lambda p: (p.payload or {}).get("chunk_index", 0))
    first = chunks[0].payload or {}
    return {
        "page_path": doc_id,
        "source": first.get("source"),
        "project": first.get("project"),
        "url": first.get("url"),
        "commit": first.get("commit"),
        "total_chunks": first.get("total_chunks"),
        "text": "\n\n".join((c.payload or {}).get("text", "") for c in chunks),
    }


@app.get("/projects", dependencies=[Depends(require_key)])
def list_projects():
    from qdrant_client import models as qm

    facets = get_qdrant().facets(
        collection_name=COLLECTION_NAME,
        facet=[qm.FacetRequest(session_name="project", key="project")],
        limit=100,
    )
    return {"projects": facets.results[0].facets if facets.results else []}


@app.get("/sources", dependencies=[Depends(require_key)])
def list_sources():
    from qdrant_client import models as qm

    facets = get_qdrant().facets(
        collection_name=COLLECTION_NAME,
        facet=[
            qm.FacetRequest(session_name="source", key="source"),
            qm.FacetRequest(session_name="project", key="project"),
        ],
        limit=200,
    )
    return {s.session_name: s.facets for s in facets.results}


@app.get("/collection", dependencies=[Depends(require_key)])
def collection_info():
    info = get_qdrant().get_collection(COLLECTION_NAME)
    return {
        "name": info.name,
        "dim": info.vector_size,
        "points": info.points_count,
        "indexed_at": int(time.time()),
    }
