# REST API

База: `http://127.0.0.1:8300` (доступна только с самого сервера).
Формат ответов: JSON. Все тексты — UTF-8.

## Аутентификация

Кроме `/health`, все эндпоинты требуют ключ:

```
X-API-Key: <RAG_API_KEY>
```

Без ключа или с неверным ключом — `401 {"detail": "Invalid or missing API key"}`.
Локально (на самом сервере) ключ можно не передавать: в compose стоит
`ALLOW_LOCALHOST=true`, а контейнер слушает только `127.0.0.1`.

## Сводка

| Метод | Путь | Назначение |
|---|---|---|
| GET | `/health` | живость + модель + размерность |
| POST | `/search` | основной семантический поиск |
| POST | `/search/batch` | несколько запросов одним вызовом |
| GET | `/documents/{doc_id}` | полный текст документа по частям |
| GET | `/projects` | список проектов |
| GET | `/sources` | список источников + последние коммиты |
| GET | `/collection` | состояние коллекции |
| GET | `/stats` | сводка по индексам |

---

## GET /health

Аутентификация не нужна.

```bash
curl http://127.0.0.1:8300/health
```

```json
{
  "status": "ok",
  "version": "1.3.0",
  "qdrant": true,
  "model_loaded": true,
  "model": "intfloat/multilingual-e5-small",
  "dimensions": 384,
  "collection": "rag_knowledge",
  "points": 763
}
```

Если Qdrant недоступен — `503` и `"status": "degraded"`. Если не удалось
загрузить модель — `503` и `"model_loaded": false`. Это единственная точка,
полезная извне для мониторинга.

## POST /search

```bash
curl -X POST http://127.0.0.1:8300/search \
  -H "Content-Type: application/json" \
  -d '{"query": "как оформить доставку в Сербию", "limit": 5, "project": "Tamir-Balkan"}'
```

Тело:

| Поле | Тип | По умолчанию | Смысл |
|---|---|---|---|
| `query` | string | обязателено | запрос на естественном языке |
| `limit` | int 1…100 | 10 | сколько результатов вернуть |
| `project` | string \| null | null | фильтр по проекту (точное совпадение) |
| `source` | string \| null | null | фильтр по имени источника |
| `path_contains` | string \| null | null | подстрока в пути документа |

Ответ:

```json
{
  "results": [
    {
      "id": "5d6a…",
      "score": 0.631,
      "text": "…фрагмент документа…",
      "source": "Tamir-Balkan",
      "project": "Tamir-Balkan",
      "page_path": "docs/kb/delivery-rules.md",
      "url": "https://github.com/Ascaronus/Tamir-Balkan/blob/8e2f…/docs/kb/delivery-rules.md",
      "commit": "8e2f1a9c…",
      "indexed_at": "2026-11-30T21:04:11Z",
      "chunk_index": 2,
      "total_chunks": 7
    }
  ],
  "total": 5,
  "took_ms": 74,
  "embed_ms": 61
}
```

`took_ms` — время всего запроса, `embed_ms` — из него время эмбеддинга. На 4 ядрах
`embed_ms` ≈ 60…70 мс на запрос. Дубли (одинаковый путь + одинаковое начало текста)
склеиваются, поэтому `total` может быть меньше `limit`.

Ошибки: `401` — ключ; `500` — Qdrant или модель недоступны (текст ошибки в `detail`).

## POST /search/batch

Один вызов на несколько запросов — заметно быстрее, чем цикл по `/search`,
потому что модель вызывается одним батчем.

```bash
curl -X POST http://127.0.0.1:8300/search/batch \
  -H "Content-Type: application/json" \
  -d '{"queries": ["доставка Сербия", "гарантия", "refund policy"], "limit": 3, "project": "Tamir-Balkan"}'
```

Тело: `queries` — от 1 до 50 строк; `limit` — 1…50, по умолчанию 5; фильтры как у `/search`.
Ответ: `{"results": [[…], […], […]], "took_ms": 118}` — массив массивов в том же порядке,
что и `queries`.

## GET /documents/{doc_id}

Возвращает документ целиком, склеенный из чанков по возрастанию `chunk_index`.
`doc_id` берётся из поля `page_path` результата поиска;slashes в пути сохраняются.

```bash
curl "http://127.0.0.1:8300/documents/docs/kb/delivery-rules.md?project=Tamir-Balkan"
```

Ответ:

```json
{
  "doc_id": "docs/kb/delivery-rules.md",
  "project": "Tamir-Balkan",
  "source": "Tamir-Balkan",
  "url": "https://github.com/Ascaronus/Tamir-Balkan/blob/8e2f…/docs/kb/delivery-rules.md",
  "commit": "8e2f1a9c…",
  "total_chunks": 7,
  "text": "…полный текст документа…"
}
```

`404 {"detail": "Document not found"}` — если в коллекции нет чанков с таким путём.

## GET /projects

```json
{"projects": ["Tamir-Balkan", "Tamir-QA-Automation"]}
```

## GET /sources

Список источников из конфигурации индексатора + последние проиндексированные коммиты
из метаданных в Qdrant.

```bash
curl "http://127.0.0.1:8300/sources?project=Tamir-Balkan"
```

Каждый источник: `name`, `project`, `type` (`git` / `local`), `location`, `enabled`.
В ответе также есть `commits` — карта `source → commit`, если такие метаданные есть.

## GET /collection

```json
{
  "name": "rag_knowledge",
  "exists": true,
  "points": 763,
  "vectors_count": 763,
  "indexed": true,
  "fields": {
    "project": 2,
    "source": 2,
    "source_type": 1,
    "doc_type": 7,
    "language": 3,
    "model": 1
  }
}
```

`fields` — количество разных значений поля, полезная проверка целостности после реиндекса.

## GET /stats

Сводка по индексам из метаданных Qdrant: число точек, разбивка по проектам, источникам,
типам документов и языкам, последний коммит по каждому источнику.

---

## Типичные ошибки

| Код | Причина |
|---|---|
| `401` | нет или неверен `X-API-Key` |
| `404` на `/documents/...` | путь есть в ваших заметках, но в коллекции его нет — проверьте `page_path` из свежего поиска |
| `500` | Qdrant недоступен или модель не загрузилась — см. `GET /health` |
| пустой `results` при работающем `/health` | коллекция пуста (индексация не выполнена) или фильтр `project`/`source` не совпадает |
