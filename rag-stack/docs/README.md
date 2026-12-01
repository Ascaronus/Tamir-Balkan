# RAG Stack — универсальная база знаний для TAMIR

Универсальный RAG-сервис на выделенном домашнем сервере `tamir-server`
(192.168.1.143). **Только поиск и эмбеддинги — никакой генерации на сервере.**

```
Windows (OpenCode, LLM)  ──►  MCP / REST  ──►  Qdrant (векторы) + Git-индексатор
```

LLM остаётся на Windows-ПК: он вызывает MCP-инструменты, получает готовый
контекст и отвечает сам. Сервер только ищет.

## Из чего состоит

| Сервис | Порт | Назначение |
|---|---|---|
| `rag-qdrant` | 6333 (HTTP), 6334 (gRPC) | Векторная БД. Хранит чанки и метаданные |
| `rag-backend` | 8300 (только `127.0.0.1`) | FastAPI: REST-поиск, эмбеддинги FastEmbed |
| `rag-mcp` | 8310 | MCP-сервер + Git-индексатор (poll каждые 5 мин) |

Образы: `qdrant/qdrant:v1.15.0`, Python 3.12-slim + `fastembed` + `qdrant-client`.
Модель эмбеддингов: **`intfloat/multilingual-e5-small` (384 измерения)**.

## Что уже индексируется

- `Tamir-Balkan` — исходники, `docs/` (включая `docs/kb/`), `openspec/specs`, архив спецификаций
- `Tamir-QA-Automation` — тесты и документация

Источники описаны в `sync_config.json` — добавить новый проект = одна запись в JSON.

## Быстрый старт

```bash
cd rag-stack
cp .env.example .env        # и вписать свои ключи
docker compose up -d --build
./scripts/health.sh
```

Подробно: [INSTALL.md](INSTALL.md). Деплой на сервер: [`deploy/deploy.sh`](../deploy/deploy.sh).

## Как пользоваться

**REST** (локально на сервере или через nginx):

```bash
curl -s localhost:8300/search \
  -H "Content-Type: application/json" -H "X-API-Key: $RAG_API_KEY" \
  -d '{"query":"как оформить возврат","limit":5}'
```

**MCP** (для OpenCode / Claude с Windows-ПК): инструменты `search_knowledge`,
`get_document`, `list_projects`, `list_sources`, `get_sync_status`, `trigger_sync`.
См. [MCP.md](MCP.md).

**Напрямую в Qdrant** (быстрее всего, для своих клиентов): gRPC/HTTP на `:6333`.
Эмбеддинги при этом считает заказчик — модель должна совпадать.

## Ключевые свойства

- **Инкрементальный Git-sync**: коммиты индексируются один раз, повторный полл
  при неизменном HEAD не делает ничего. Повторная индексация идемпотентна
  (стабильные id), дубликатов нет.
- **Русский/сербский/английский/код** в одном пространстве. Замеренные
  сходства см. в [ARCHITECTURE.md](ARCHITECTURE.md).
- **Фильтры по проекту, типу документа и языка** — отдельные keyword-индексы.
- **Лимиты ресурсов**: вся сборная ≤ 2 GiB RAM (Qdrant 768m, backend 900m,
  mcp/indexer 400m) на 4 ядрах.
- **Бэкапы**: снапшоты Qdrant с ротацией и *проверенным* восстановлением.
- **Секреты не индексируются**: denylist `.env*`, `**/secrets/**`, ключей SSH.

## Границы и ограничения (честно)

- Сервер **не генерирует** ответы: нет Ollama/llama.cpp и не появится.
- `rag-backend` слушает **только на 127.0.0.1** — снаружи он недоступен по
  замыслу (аутентификация только у MCP и REST-фасада). Наружу отдаются
  `6333` (Qdrant) и `8310` (MCP) по правилом `ufw` для `192.168.1.0/24`.
- RRF-гибрид (BM25 + вектор) сейчас **не** включён: токсирование на кириллице
  даёт шум. Решено на этапе аудита, см. ADR в [ARCHITECTURE.md](ARCHITECTURE.md).
- Один источник с недоступным git-remote пропускается целиком — его старые
  векторы не удаляются (защита от «удаления базы из-за таймаута сети»).

## Карта документации

| Файл | О чём |
|---|---|
| [INSTALL.md](INSTALL.md) | Установка с нуля, переменные, деплой |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Схема, модель, замеры, ADR |
| [CONFIGURATION.md](CONFIGURATION.md) | Все настройки и `sync_config.json` |
| [API.md](API.md) | REST-эндпоинты и примеры |
| [MCP.md](MCP.md) | Подключение MCP к OpenCode/Claude с Windows |
| [GIT-SYNC.md](GIT-SYNC.md) | Как работает индексация, идемпотентность, deploy-keys |
| [BACKUP-RESTORE.md](BACKUP-RESTORE.md) | Снапшоты, cron, проверка восстановления |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | Типовые неисправности |
