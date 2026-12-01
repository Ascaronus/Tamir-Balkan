# Установка

Проверено на сервере: **Ubuntu Server 24.04.5 LTS, 4 CPU, 15.6 GiB RAM, 322 GiB
свободно, Docker 29.10.1, Docker Compose v5.8.0**. Разворачивалось в
`/home/giper/rag-stack`.

## 0. Предварительные требования

```bash
docker --version                 # 29.x
docker compose version           # v5.x
free -h && df -h / && nproc      # минимум ~4 GiB свободно и ~20 GiB на диске
```

Образы **пиннятся по тегам** (`qdrant/qdrant:v1.15.0`,
`python:3.12-slim-bookworm`), `latest` нигде не используется. Тянем один раз:

```bash
docker pull qdrant/qdrant:v1.15.0
```

## 1. Ключ-доступ к приватным репозиториям

Индексеру нужен **read-only** доступ к репозиториям, которые индексируются.
Отдельный deploy-ключ на репозиторий (Settings → Deploy keys, без прав на запись):

```bash
cd ~/rag-stack
mkdir -p deploy-keys
ssh-keygen -t ed25519 -f deploy-keys/id_ed25519_ro -N '' -C 'rag-indexer-ro'
cat deploy-keys/id_ed25519_ro.pub     # эту строку добавить в Deploy keys репозитория
chmod 600 deploy-keys/id_ed25519_ro
```

`deploy-keys/` в `.gitignore`, наружу не попадает. Публичные репозитории можно
клонировать по `https://` — тогда ключ вообще не нужен.

Перед первой синхронизацией разово принять ключ GitHub:

```bash
ssh-keyscan -t ed25519 github.com >> ~/.ssh/known_hosts 2>/dev/null
```

(иначе `GIT_SSH_COMMAND=ssh -o StrictHostKeyChecking=yes` прервёт синхронизацию).

## 2. Конфигурация

```bash
cd ~/rag-stack
cp .env.example .env
openssl rand -hex 32             # одно значение → RAG_API_KEY
openssl rand -hex 32             # другое значение → RAG_MCP_API_KEY
nano .env                        # ключ + RAG_QDRANT_API_KEY (можно оставить пустым в LAN)
```

Список источников — `sync_config.server.json` (не коммитится, живёт на сервере):

```bash
cp sync_config.json sync_config.server.json
nano sync_config.server.json     # url / project / branch / include / exclude
```

## 3. Запуск

```bash
cd ~/rag-stack
docker compose up -d --build
docker compose ps
```

Первый `--build` ставит `fastembed`/`qdrant-client` и скачивает модель E5 —
несколько минут, дальше кэш volume `fastembed_cache` делает повторный старт
секундным.

Проверка:

```bash
curl -s localhost:8300/health
curl -s localhost:8310/status
curl -s http://localhost:6333/collections/rag_knowledge
```

## 4. Первая синхронизация

```bash
curl -s -X POST localhost:8310/index -H 'Content-Type: application/json' -d '{}'
curl -s localhost:8310/status
```

Дальше индексер сам проверяет репозитории каждые `SYNC_INTERVAL` секунд (300).

Готово, если `rag_knowledge` содержит векторы и поиск отвечает:

```bash
curl -s -X POST http://localhost:6333/collections/rag_knowledge/points/search \
  -H 'Content-Type: application/json' \
  -d '{"vector":[-0.00757,-0.00943,-0.03443,-0.07837],"limit":1}'
```

(векторы даёт индексер; это лишь проверка, что Qdrant отвечает).

## 5. Деплой обновлений с рабочей машины

`deploy/deploy.sh` — rsync + `up -d --build` + самопроверка. Скрипт запускается
**на сервере**, поэтому ему нужен ssh-ключ к репозиторию (ssh-agent или тот же
deploy-ключ) либо `https://`-URL с токеном.

```bash
git clone --depth 1 https://github.com/Ascaronus/Tamir-Balkan.git /tmp/rag-dl
bash /tmp/rag-dl/rag-stack/deploy/deploy.sh <server> <user> /home/giper Tamir-Balkan master
```

Скрипт не трогает на сервере `.env`, `sync_config.server.json` и
`deploy-keys/` — они сохраняются через `--exclude` и бэкап перед rsync.

## 6. Открытие доступа в LAN (нужен root)

По умолчанию наружу не открыто ничего. Чтобы локальные потребители
(Claude Code на Windows, `qa-orchestrator`) видели сервис:

```bash
sudo ufw allow from 192.168.1.0/24 to any port 6333 proto tcp   # Qdrant
sudo ufw allow from 192.168.1.0/24 to any port 8310 proto tcp   # MCP / индексер
```

**Эти два правила на текущем стенде ещё не применены** — они выполняются под
root, а root на этом шаге не подтверждён. До их применения сервис доступен
только с самого сервера. Правило `to any port ... proto tcp` важно: у `ufw`
правила без явного порта не совпадают с соединениями, пришедшими на конкретный
порт.

Снаружи LAN доступ закрыт: `ufw` стоит в `deny Incoming`, плюс отдельное
`deny from 5.165.15.181`.

## 7. Автозапуск

Контейнеры запускаются вместе с Docker (`restart: unless-stopped`), Docker
стартует systemd'ом. Отдельного юнита не требуется. Проверить после reboot:

```bash
docker ps --format '{{.Names}}' | grep rag-
```
