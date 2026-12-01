# BACKUP-RESTORE — резервные копии и восстановление

Резервируем только то, что нельзя пересоздать за секунды: **векторы Qdrant**.
Исходники индексируются заново из Git, а настройки хранятся в файлах, которые и так
под rsync на сервере.

---

## 1. Что бэкапим

| Что | Как | Нужно ли бэкапить |
|---|---|---|
| Векторы (`rag_knowledge`) | снапшот Qdrant | **да** |
| `.env`, `sync_config.server.json`, `deploy-keys/` | обычные файлы | да (копируются как файлы) |
| Код сервиса | Git / rsync | нет |
| Логи | `/var/log` | нет |

Раздел **Логи и производительность** в Qdrant (`/qdrant/storage`) в снапшот **не входит**:
после восстановления конфигурация разделов возвращается вручную (см. §5).

---

## 2. Скрипт бэкапа

`scripts/rag_backup.sh` — создаёт снапшот на лету (без остановки контейнера), забирает его
из контейнера и прикладывает ротацию.

```bash
# /home/giper/rag-stack/scripts/rag_backup.sh
CHUNK=2048                # кусок снапшота, МБ
KEEP=7                    # сколько копий хранить
DEST=/home/giper/backups/rag
```

Как работает:

1. `POST /collections/rag_knowledge/snapshots` c `create_snapshot=true` и
   `recreate_snapshot=true` → Qdrant отдаёт файл в `/qdrant/snapshots`;
2. `docker cp rag-qdrant:/qdrant/snapshots/<file> $DEST/tmp-<stamp>.snapshot`;
3. атомарный `mv` в `rag-snap-<stamp>.snapshot`;
4. удаляет снапшот из Qdrant (`DELETE /snapshots/<file>`) — чтобы диск не рос;
5. ротация: оставляет **7 последних** копий.

Результат на сервере:

```
/home/giper/backups/rag/rag-snap-20261130-2352.snapshot   23.8 MB
/home/giper/backups/rag/backup.log
```

Нужный размер снапшота сильно зависит от `chunk_size`: при `chunk_size: 3000`
индекс получается заметно крупнее, чем при `1200` (замерено: 129 MB против 24 MB).
Мелкие чанки = меньше вес бэкапа и точнее выдача.

---

## 3. Ротация по cron

```cron
0 3 * * * /home/giper/rag-stack/scripts/rag_backup.sh >> /home/giper/backups/rag/backup.log 2>&1
```

Проверить, что cron установлен:

```bash
crontab -l
tail /home/giper/backups/rag/backup.log
```

---

## 4. Проверка восстановления (обязательно!)

Бэкап без проверки восстановления — это не бэкап. Скрипт
`scripts/verify_restore.sh` разворачивает копию в **одноразовую коллекцию** и ничего не
трогает в рабочей:

1. загружает снапшот в Qdrant (`POST /snapshots`);
2. `POST /snapshots/rag_knowledge/recover` с `recreate_collection=true`;
3. сравнивает число векторов с ожидаемым и делает тестовый поиск по восстановленной копии;
4. **сразу удаляет** временную коллекцию и загруженный снапшот.

Запуск:

```bash
/home/giper/rag-stack/scripts/verify_restore.sh
```

Реальный прогон (30.11.2026):

```
RESTORE OK: vectors=497, search 'test'=0.6043
Done in 2.3s
```

> Число векторов в проверке (497) соответствовало снапшоту на момент теста; в
> текущей версии скрипт берёт ожидаемое число из самой коллекции, а **размерность
> определяется автоматически** по живой коллекции — чтобы проверка не ломалась после
> смены модели эмбеддингов.

---

## 5. Полное восстановление «с нуля»

Если Qdrant лёг и коллекция потеряна:

```bash
# 1. Поднять чистый стек
cd /home/giper/rag-stack && docker compose up -d

# 2. Залить снапшот (положить файл в /home/giper/backups/rag)
curl -X POST "http://localhost:6333/snapshots" \
  -H 'Content-Type: multipart/form-data' \
  -F name=rag-snap-XXXX.snapshot -F @/home/giper/backups/rag/rag-snap-XXXX.snapshot

# 3. Восстановить коллекцию из снапшота
curl -X POST "http://localhost:6333/collections/rag_knowledge/snapshots/recover?recreate_collection=true" \
  -H 'Content-Type: application/json' \
  -d '{"snapshot": "rag-snap-XXXX.snapshot"}'
```

**Не забыть** вернуть разделы (снапшот их не хранит):

```bash
curl -X PUT http://localhost:6333/collections/rag_knowledge/indexes \
  -H 'Content-Type: application/json' \
  -d '{"field_name":"metadata.page_path","enable":true,"exact":false}'
curl -X PUT http://localhost:6333/collections/rag_knowledge/indexes \
  -H 'Content-Type: application/json' \
  -d '{"field_name":"metadata.language","enable":true,"exact":true}'
```

**Альтернатива проще:** вместо восстановления снапшота просто перезалить индекс из Git —
`curl -X POST http://localhost:8300/index -d '{}'`. При включённой идемпотентности
(ADR-3) это безопасно.

---

## 6. Резервное копирование конфигов

```bash
mkdir -p /home/giper/backups/rag-conf
tar czf /home/giper/backups/rag-conf/conf-$(date +%F).tar.gz \
  -C /home/giper/rag-stack .env sync_config.server.json deploy-keys
```

`.env` содержит ключи — храните эти архивы под теми же правами, что и исходный файл
(`chmod 600`), и не выкладывайте их в Git.

---

## 7. Чек-лист

- [ ] `crontab -l` — задача `0 3 * * *` на месте
- [ ] `ls /home/giper/backups/rag` — есть свежие снапшоты, не больше 7
- [ ] `verify_restore.sh` завершается строкой `RESTORE OK` (запускать раз в месяц)
- [ ] Архив конфигов не старше месяца
- [ ] Диск: `df -h` — на бэкапы отведено не больше 5 ГБ
