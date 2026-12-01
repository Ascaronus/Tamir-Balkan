#!/usr/bin/env bash
# Деплой RAG-стека на сервер (по образцу youtrack-stack/deploy/deploy.sh).
#
#   ./deploy/deploy.sh                 # деплой на tamir-staging (giper@192.168.1.143)
#   RAG_SSH=giper@host RAG_DIR=/home/giper/rag-stack ./deploy/deploy.sh
#
# Не пересобирает чужие проекты и не трогает их контейнеры.
set -euo pipefail

SSH="${RAG_SSH:-giper@192.168.1.143}"
REMOTE_DIR="${RAG_DIR:-/home/giper/rag-stack}"
SRC="$(cd "$(dirname "$0")/.." && pwd)/"

echo "==> Синхронизация $SRC -> $SSH:$REMOTE_DIR (только rag-stack)"
ssh "$SSH" "mkdir -p $REMOTE_DIR"
# --delete только внутри rag-stack; .env и sync_config.json на сервере не трогаем.
rsync -az --delete \
  --exclude '.env' \
  --exclude 'sync_config.server.json' \
  --exclude 'deploy-keys/' \
  "$SRC" "$SSH:$REMOTE_DIR/"

echo "==> Сборка и старт rag-stack"
ssh "$SSH" "cd $REMOTE_DIR && docker compose up -d --build 2>&1 | tail -12"

echo "==> Проверка"
ssh "$SSH" "cd $REMOTE_DIR && docker compose ps && sleep 25 && \
  curl -s -m 5 localhost:6333/collections && echo && \
  curl -s -m 20 -X POST localhost:8310/index -H 'Content-Type: application/json' \
    -H \"X-API-Key: \$(grep -m1 '^RAG_MCP_API_KEY=' .env | cut -d= -f2-)\" -d '{}'"
echo "Готово."
