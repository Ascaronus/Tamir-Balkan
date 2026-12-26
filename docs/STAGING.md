# Staging: test.tamir.rs / test-api.tamir.rs

[First checks](#first-checks) · [How the Pipeline Works](#how-the-pipeline-works) · [Connecting to the Machine](#connecting-to-the-machine) · [Layout on the Machine](#layout-on-the-machine) · [Infrastructure: docker-compose.staging.yml](#infrastructure-docker-composestagingyml) · [Secrets and Configuration](#secrets-and-configuration) · [Staging test data](#staging-test-data)

## First checks

Для проверки задачи начните с адресов и версии. Установка раннера и восстановление дампа нужны при обслуживании среды. Не обновляйте базу ради повторного запуска одного теста.

| Проверка | Что ожидается | Если результат отличается |
| --- | --- | --- |
| [Витрина](https://test.tamir.rs/rs) и [панель](https://test-api.tamir.rs/app) | Открывается тестовый домен либо вход через защиту | Проверить маршрут туннеля и доступ для своей роли |
| Версия магазина | SHA совпадает с проверяемой сборкой | Сверить последний Deploy to Staging и возможный следующий push |
| Письмо регистрации | Код попал в тестовый Mailpit | Проверить SMTP окружения и время запроса |
| Изоляция | Страницы закрыты от индексации, аналитика выключена | При риске отправки настоящим клиентам остановить сценарии с записью |
| Приёмка | Итог привязан к версии и среде | Воспользоваться [ручным маршрутом](QA-PLAYBOOK.md) |

Стенд проверяет следующий релиз **до** прода: тот же код, что в `main`, та же сборка и те же
скрипты подготовки, но своя база, свой SMTP, свой CAPTCHA и своя админка. Прод при этом не
трогается ни деплоем стенда, ни данными.

Стенд поднят на машине владельца (HP Mini, `tamir-staging` → 192.168.1.143, хост `tamir-server`,
Ubuntu 24.04). Публичный вход — только через Cloudflare Tunnel: ни проброса портов, ни nginx.

## How the Pipeline Works

```
PR → Verify (GitHub-hosted) → merge в main → Verify на push в main
                                                 ├─► Deploy to Staging (авто, self-hosted runner на HP Mini)
                                                 └─► Deploy TAMIR (прод, только ручной workflow_dispatch по SHA)
```

- Push в `main` запускает [Verify storefront and backend](../.github/workflows/verify.yml), кроме изменений, целиком состоящих из `docs/**`, `openspec/**` и `**.md`. На PR в main этот фильтр не применяется. При пропуске Verify на push автоматического обновления стенда нет. [Где взять SHA](RELEASE-CHECKLIST.md).
- После зелёного Verify на push в `main` автоматически стартует **Deploy to Staging**
  (`.github/workflows/deploy-staging.yml`): job `gate` на GitHub-раннере проверяет через API, что
  коммит входит в `main` и что прогоны `verify.yml` на нём (в `main`, события `push`/`workflow_dispatch`)
  завершены успешно, затем job `deploy`
  на self-hosted runner вызывает `scripts/deploy-staging.sh <sha>`.
- Прод (`deploy.yml`) автоматически не запускается никогда: только `workflow_dispatch`
  с обязательным вводом `sha` (40 hex), который прошёл Verify в `main`.
  Подробности — [DEPLOY.md](../DEPLOY.md).

Триггеры `pull_request`/`push` у deploy-workflow нет намеренно: код из PR не должен попадать
на self-hosted runner, у которого есть доступ к стенду (deploy key, docker, pm2). Сам раннер
работает под выделенным непривилегированным пользователем `actions-runner` — GitHub `config.sh`
запрещает регистрацию от root. `workflow_run` берёт файл workflow из default branch,
поэтому на машине исполняется только уже слитый в `main` код.

Дополнительная защита на самой машине: `deploy-staging.sh` требует, чтобы целевой коммит был
предком `origin/main` (`git merge-base --is-ancestor`). Обход — только ручным запуском по SSH
с `TAMIR_ALLOW_NON_MAIN=1`.

## Connecting to the Machine

Алиас в `~/.ssh/config` машины владельца:

```
Host tamir-staging
    HostName 192.168.1.143
    User giper
    IdentityFile ~/.ssh/tamir_staging
    IdentitiesOnly yes
```

```powershell
ssh tamir-staging hostname        # tamir-server
ssh tamir-staging "uname -a"
```

Ключ `~/.ssh/tamir_staging` (ed25519) защищён кодовой фразой; для неинтерактивных подключений
её нужно загружать в `ssh-agent` (задача входа `Tamir-Staging-SSH-Add`). Кодовая фраза в Git не
хранится. Всем стендом обслуживает выделенный пользователь `actions-runner` — под ним работают
self-hosted runner GitHub Actions, pm2 и docker (вход в группу `docker`); `root` нужен только для
`apt`, systemd-юнитов и `staging-tunnel.sh`. Ручные команды на машине — `sudo -u actions-runner …`.

## Layout on the Machine

Всё стенда — в одном каталоге, прод его не видит:

| Путь | Назначение |
| --- | --- |
| `/opt/tamir-staging/repo` | постоянный клон (deploy key только на чтение); деплой переключает его на целевой коммит и перезапускает свои скрипты из него |
| `/opt/tamir-staging/releases/<UTC>-<sha>` | каталоги релизов, как на проде |
| `/opt/tamir-staging/current`, `current-backend`, `current-frontend` | ссылки на активный релиз |
| `/opt/tamir-staging/backups/<release id>` | `pg_dump` staging-БД, env-снимок, экосистема предыдущего релиза, `pm2 jlist` |
| `/opt/tamir-staging/logs` | логи pm2 (`backend.log`, `backend.error.log`, `frontend.*`) |
| `/opt/tamir-staging/shared/uploads` | загруженные медиа (`static`, `private-static`) — вне релизов |
| `/opt/tamir-staging/secrets` | секреты стенда, режим `700`, вне Git |
| `/opt/tamir-staging/deploy.lock` | `flock`: параллельные деплои запрещены |

PM2-процессы называются так же, как на проде (`tamir-backend`, `tamir-frontend`) — это требование
`scripts/check-review-config.cjs`, но работают они из каталога релиза стенда и с портами,
заданными в экосистеме релиза.

## Infrastructure: `docker-compose.staging.yml`

Отдельный Compose-файл с проектом `tamir-staging` (не путать с прод-`docker-compose.yml`):

- `postgres:16`, `redis:7-alpine`, `axllent/mailpit:v1.33`;
- тома `tamir-staging-pg` и `tamir-staging-mailpit` — свои, прод-тома не используются;
- порты базы, Redis и SMTP проброшены **только на loopback**: `127.0.0.1:5432`, `127.0.0.1:6379`,
  `127.0.0.1:587`. Наружу из приложения смотрит исключительно cloudflared;
- одно исключение — веб-интерфейс Mailpit (`8025:8025`): он открыт на интерфейсы домашней сети,
  чтобы тестовые письма были видны с рабочего компьютера, и закрыт HTTP Basic (`MP_UI_AUTH`);
- у всех сервисов `healthcheck`, БД и Redis изолированы именем проекта и ролью `tamir_staging`.

База и Redis доступны приложениям по `127.0.0.1`. Проверка «ничего лишнего не торчит наружу»
встроена в bootstrap и smoke (`staging_ports_are_loopback`): она разбирает каждую публикацию
(порт + адрес) и допускает непро-loopback-адрес только для `8025`, и только если в секретах задан
`MP_UI_AUTH`.

## Secrets and Configuration

Секреты генерирует `scripts/staging-bootstrap.sh` и складывает в `/opt/tamir-staging/secrets`
(права `600`/`700`, вне Git, в отчётах и логах не публикуются):

| Файл | Что внутри |
| --- | --- |
| `docker.env` | пароли Postgres/Redis для Compose + `MP_UI_AUTH` — HTTP Basic веб-почты Mailpit |
| `backend.env` | копия кладётся в `backend/.env` релиза: `DATABASE_URL`, `REDIS_URL`, секреты JWT/COOKIE/reviews, SMTP |
| `frontend.env` | копия в `frontend/.env.production.local`: `NEXT_PUBLIC_*` (печатаются в бандл — обязана быть до сборки) |
| `mail/mailpit-ca.crt`, `mail/mailpit-ca.key`, `mail/mailpit-tls.crt`, `mail/mailpit-tls.key` | self-signed CA + сертификат Mailpit для STARTTLS |
| `turnstile-site-key`, `turnstile-secret-key` | виджет Turnstile для `test.tamir.rs` и его secret |
| `publishable-key` | publishable key **staging**-магазина (кэш из БД, сбрасывается при пересоздании БД) |
| `staging-admin.txt` | креды админки стенда (вход на `https://test-api.tamir.rs/app`) |

Отдельные значения (не секреты): `MEDUSA_BACKEND_HOST=127.0.0.1`,
`MEDUSA_BACKEND_URL=https://test-api.tamir.rs`, `MEDUSA_PUBLIC_BACKEND_URL=https://test-api.tamir.rs`,
`COOKIE_SECURE=true`, `STORE_CORS_ORIGINS`/`ADMIN_CORS_ORIGINS` на `test.tamir.rs`,
`TURNSTILE_HOSTNAMES=test.tamir.rs`, `NODE_ENV=production`.

Важно: `medusa-config.ts` в `NODE_ENV=production` по умолчанию подставляет прод
`https://api.tamir.rs`, поэтому staging обязан задавать `MEDUSA_PUBLIC_BACKEND_URL` сам —
иначе cookie и запросы витрины уйдут на прод. Guard `staging_assert_config_safe` в
`scripts/lib/staging-release.sh` не даёт деплою пройти, если в env-файлах встречается
прод-домен, прод-строка БД/Redis или адрес, не указывающий на `test.*`/loopback.

### Password Gate (стенд под паролем)

Стенд закрыт паролем: он гейтит **бэкенд** (`backend/src/api/guard.ts`), поэтому
админка, `/store/*`, `/admin/*` и GraphQL требуют пароль, а витрина открывается только
когда бэкенд её отдаёт. Настройки лежат в секретах, не в Git:

| Файл | Переменные |
| --- | --- |
| `secrets/backend.env` | `GUARD_PASSWORD_SHA256` (hex SHA-256 пароля), `GUARD_COOKIE_SECRET` (HMAC cookie `tamir_guard`), `GUARD_ALLOW_CIDRS=100.64.0.0/10` (Tailscale), `GUARD_SERVICE_TOKEN` |
| `secrets/frontend.env` | `GUARD_SERVICE_TOKEN` — то же значение, без префикса `NEXT_PUBLIC_` |

Серверные вызовы витрины (`lib/medusa.ts`, роуты `api/medusa`, `api/chat`,
`api/auth/login`) несут заголовок `x-tamir-guard` — витрина ходит в бэкенд через
`test-api.tamir.rs`, то есть с тем же публичным IP, что и браузер, и отличить её по
адресу нельзя. Это единственный обход кроме loopback и Tailscale; в браузер он не
попадает.

Деплой это проверяет косвенно: healthcheck `scripts/activate-release.sh` ждёт
`http://127.0.0.1:3000/sitemap.xml`, а `sitemap.ts` вытаскивает каталог через API. Без
совпадающего `GUARD_SERVICE_TOKEN` sitemap отвечает `500`, healthcheck не проходит и
релиз откатывается, хотя `/health` (он публичный) отвечает `200`.

Смена пароля: `printf '%s' "$PAROL" | sha256sum` → новое значение
`GUARD_PASSWORD_SHA256`, вместе с ним меняются `GUARD_COOKIE_SECRET` и
`GUARD_SERVICE_TOKEN`, затем `pm2 reload tamir-backend tamir-frontend` и
`bash scripts/staging-smoke.sh`.

## Staging test data

Скрипт [deploy-staging.sh](../scripts/deploy-staging.sh) после db:migrate вызывает setup-reviews и setup-decimal-attributes. Полный seed по умолчанию отключён. Не включайте TAMIR_ALLOW_SEED на базе с ценными данными. Отдельный шаг `seed-qa-reviews.ts` включён при `TAMIR_QA_REVIEW_FIXTURE=1` (значение по умолчанию). Он использует существующие опубликованные товары и покупателей. Если их нет, отсутствие тестовых отзывов не доказывает сбой модерации. Проверьте также [переменные проверки почты](ENVIRONMENT.md#staging-mail-and-release-variables).

## Email: Mailpit Instead of Real SMTP

Продуктовый код почты (`backend/src/utils/registration-email.ts`) требует `requireTLS` и порт
из `{587, 465}` — менять продукт под стенд нельзя, поэтому:

- Mailpit слушает `MP_SMTP_BIND_ADDR=0.0.0.0:587` с `MP_SMTP_REQUIRE_STARTTLS=true`
  (по умолчанию он слушает `0.0.0.0:1025`, поэтому переменная обязательна);
- bootstrap генерирует **self-signed CA и leaf-сертификат** с SAN
  `localhost`, `mailpit`, `host.docker.internal`, `127.0.0.1` и монтирует их в Mailpit;
- доверие к сертификату даёт только `NODE_EXTRA_CA_CERTS=<secrets>/mail/mailpit-ca.crt`
  в экосистеме релиза — без него Node отклонит STARTTLS, а продукты-тесты не отключаются;
- `SMTP_HOST=127.0.0.1`, `SMTP_PORT=587`, `SMTP_USER=staging@tamir.local`,
  `MP_SMTP_AUTH_ACCEPT_ANY=true`.

Почта стенда никуда наружу не уходит: письма видны в веб-интерфейсе Mailpit
`http://<IP стенда>:8025` (например `http://192.168.1.143:8025`) — он открыт на интерфейсы
домашней сети и закрыт HTTP Basic: логин `mailpit`, пароль — `MP_UI_AUTH` из `secrets/docker.env`
(туда же он попадает через `env_file`). Публичного адреса у почты нет, и в Cloudflare-туннеле её
нет: с ноутбука вне домашней сети ящик недоступен — так намеренно, потому что в нём коды
регистрации. Пароль закрывает и API, поэтому `staging-smoke.sh` читает `MP_UI_AUTH` и отдаёт его
проверке тракта в `STAGING_MAILPIT_AUTH`.

Проверка идёт через продуктовый тракт: `backend/src/scripts/staging-mail-check.ts` вызывает
`sendRegistrationCode()` и затем ищет письмо в API Mailpit (с `Authorization: Basic`).
Если пароль нужен руками, в отчётах его не печатают: bootstrap только говорит, где он лежит.
Посмотреть значение может только владелец секретов:

```bash
sudo -u actions-runner grep '^MP_UI_AUTH=' /opt/tamir-staging/secrets/docker.env
```

Как включить веб-почту на машине (порядок важен: смоук требует и опубликованного `8025`, и
пароля, поэтому контейнер и секрет меняются до проверки):

```bash
# 1. клон обязан содержать свежий docker-compose.staging.yml (его читает bootstrap/smoke).
#    Штатно это делает деплой: `TAMIR_ALLOW_NON_MAIN=1 bash scripts/deploy-staging.sh <40-hex SHA>`
#    (обход нужен, пока коммит не в main). Ниже — тот же результат вручную, без сборки релиза:
sudo -u actions-runner bash -c 'cd /opt/tamir-staging/repo && git fetch origin main && git checkout -q --force --detach origin/main'
# 2. bootstrap идемпотентен: допишет MP_UI_AUTH в существующий docker.env и пересоздаст mailpit.
#    Без --force-secrets, иначе пересоздались бы пароли Postgres живой базы.
sudo -u actions-runner bash scripts/staging-bootstrap.sh
# 3. проверка: наружу слушает 0.0.0.0, без пароля — 401
sudo -u actions-runner bash -c 'ss -ltn | grep :8025; curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8025/'
sudo -u actions-runner bash scripts/staging-smoke.sh
```

Письма не теряются: ящик лежит в томе `tamir-staging-mailpit` (`MP_DATABASE=/data/mailpit.db`),
пересоздание контейнера его не затрагивает.

## Public Entry: Cloudflare Tunnel

`scripts/staging-tunnel.sh` (подкоманды `login` / `create` / `dns` / `status` / `remove`):

- устанавливает `cloudflared`, создаёт туннель с именем `tamir-staging`, конфиг
  `/etc/cloudflared/tamir-staging.yml` и systemd-сервис `tamir-staging-tunnel.service`;
- ingress только два: `https://test.tamir.rs → http://localhost:3000`,
  `https://test-api.tamir.rs → http://localhost:9000`;
- DNS-записи создаются **только** `test` и `test-api`; записи `tamir.rs` и `api.tamir.rs`
  скрипт не создаёт, не меняет и не удаляет — имена проверяются жёстко;
- вход в Cloudflare (`login`) интерактивный: скрипт печатает ссылку, её открывает человек
  и выбирает зону. Автоматизировать этот шаг нельзя намеренно;
- сертификат зоны cloudflared кладёт в `$HOME/.cloudflared/cert.pem` (для root это
  `/root/.cloudflared/cert.pem`); все вызовы `cloudflared` в скрипте идут с правильным `HOME`
  и `TUNNEL_ORIGIN_CERT`, поэтому `create`/`dns`/`status` видят тот же сертификат. Учётные
  данные туннеля и ingress-конфиг лежат в `/etc/cloudflared` (права `600`, каталог `700`);
- после успешного `dns` появляется маркер `/opt/tamir-staging/.tunnel-enabled` — с него
  smoke и деплой начинают проверять публичные HTTPS-адреса.

### Staging Is Closed to Search Engines

Стенд отвечает тем же кодом, что и прод, поэтому закрытие от индексации держится на имени хоста,
а не на отдельном конфиге: любой хост вне списка прод-адресов получает
`X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` на каждом ответе — включая редиректы и
служебные маршруты backend. Три ответа, которыми приложение не управляет (`/app` и
`/store/products` на `test-api`, плюс `youtrack.tamir.rs`), добирает правило Cloudflare
`seo-noindex-staging`. Стендовые адреса уже попадали в Google по картинкам, поэтому заголовок
нужен и API-хосту.

Проверка — заголовки ответов, а не только тело: `bash scripts/seo-headers-check.sh`
(норма `PASS=21 FAIL=0 GAP=0`). Полное описание, координаты правила в Cloudflare и порядок снятия
URL из индекса: [GOOGLE-SEARCH-CONSOLE.md](GOOGLE-SEARCH-CONSOLE.md).

### Google Analytics

На `test.tamir.rs`, localhost и других хостах за пределами `tamir.rs` и `www.tamir.rs`
витрина не загружает ни основной тег GA4, ни мобильные контейнеры Google Tag Manager
для iOS и Android. Ограничение проверяет текущее имя хоста в браузере.
Даже заранее сохранённое согласие из QA-фикстур не включает отправку событий. Отказ
на стенде не удаляет аналитические cookie родительского домена. Существующие записи
в отчётах не меняются. Новые переменные окружения и фильтры GA4 для этого не нужны.

Проверьте [E2E-18](https://github.com/Ascaronus/Tamir-QA-Automation/blob/main/tests/e2e/test_cookie_banner.py)
после выкладки. Для проверки приёма событий используйте [чек-лист релиза](LEGAL-AND-COOKIES.md#проверка-ga4-после-выпуска).

## Data: Anonymized Dump from Production

Стенд стартует на копии прода, но обезличенной. Порядок: с прода снимается `pg_dump`, затем на
машине владельца `scripts/staging-db-refresh.sh` пересоздаёт базу `tamir_staging`, загружает дамп
и прогоняет `scripts/sql/staging-anonymize.sql`.

Анонимизация работает по `information_schema` (не зависит от конкретной схемы): маскируются
колонки писем, имён, фамилий, телефонов, адресов, городов, индексов, получателей, трекинг-номеров,
IP, fingerprint и user-agent. Почты заменяются на
`'staging-' || md5(email) || '@anon.invalid'`. Таблица администраторов Medusa — `"user"` —
маскируется на общих основаниях, а сохранённые bcrypt-пароли прода удаляются из
`provider_identity.provider_metadata` (email `staging-<md5>@anon.invalid` восстановим перебором,
и оставленный хеш позволил бы подобрать прода-пароль на стенде). Справочники и каталог (`store`,
`region`, `product`, `collection`, `price_list`, `shipping_option`, `sales_channel`, `api_key`
и т. п.) не маскируются, иначе магазин перестанет работать. Сервисные таблицы кодов регистрации, сброса пароля
и rate limit обнуляются (`%registration_code%`, `%password_reset%`, `%login_rate%`,
`%review_rate%`, `%one_time_password%`).

Учёт выполненных масок — таблица `tamir_staging.anonymized_column`; в конце скрипт проверяет, что
оригинальных писем не осталось, и иначе завершается с `EXCEPTION`. Имена баз в guard-блоке
обязаны быть staging — прод-базу скрипт не тронет.

Дампы прода на стенде не хранятся: после загрузки промежуточный файл удаляется.

Медиа с прода на стенд переносится один раз вручную (архив `backend/static` →
`shared/uploads/static`; замер 17.11: 919 записей верхнего уровня, из них 918 файлов и каталог
`banners/` с 4 файлами — всего 922 файла, 194 МБ) и дальше между релизами не теряется,
потому что лежит вне релизов. Но в дампе адреса остаются продными, поэтому тот же
`scripts/sql/staging-anonymize.sql` переписывает префиксы `api.tamir.rs/static/`, `tamir.rs/static/`,
`localhost:9000/static/` и `127.0.0.1:9000/static/` на `https://test-api.tamir.rs/static/`
(блок `DO $media$`, колонки `url`/`thumbnail`/`thumbnail_url`/`image_url`). Иначе витрина стенда
тянула бы картинки с прода — нарушение изоляции из ТЗ. Чужие префиксы (`tamir.ua/images/uploads`,
S3-демо Medusa) не трогаются: соответствующих файлов нет ни на проде, ни на стенде, а сами строки
помечены `deleted_at`.

Найденное исключение (замер 16.11): одна residual-строка в `tamir_banner_media`
(id `media_3b7c9e98-d028-4280-b12a-0b9e1e7dd38a`) осталась с продным URL
`https://api.tamir.rs/static/banners/media_3b7c9e98-d028-4280-b12a-0b9e1e7dd38a.jpg` — блок `$media$`
её не тронул, остальные три строки той же таблицы переписаны. Файл лежит в
`shared/uploads/static/banners/`, URL отвечает 200, баннер в витрине работает, но тянется он с прода.
Лечится разовой ручной правкой на `https://test-api.tamir.rs/static/banners/…`.

## Staging Deploy: `scripts/deploy-staging.sh`

```bash
sudo -u actions-runner bash scripts/deploy-staging.sh <40-hex SHA из origin/main>
```

Шаги (всё под `flock`, при падении до активации живые процессы не тронуты):

1. Guard секретов и конфигурации (`staging_require_secrets`, `staging_assert_config_safe`).
2. `git fetch origin main` (12 попыток — GitHub периодически отвергает deploy key), затем
   проверка, что SHA — предок `origin/main`.
3. Снимок `pm2 jlist`, `pg_dump` staging-БД, экосистема предыдущего релиза — в `backups/<id>`.
4. `git archive <sha>` в `releases/<id>`, копирование env-файлов, генерация
   `ecosystem.config.cjs`, каталоги `shared/uploads/{static,private-static}`.
5. `npm ci`, `scripts/check-review-config.cjs`, сборка backend, lint/тесты и сборка витрины.
   Затем — симлинки `static`/`private-static` на `shared/uploads` в `backend/` и
   `backend/.medusa/server`. Порядок важен: `medusa build` пересоздаёт `.medusa/server`, поэтому
   симлинк, созданный до сборки, стирается и `/static` отдаёт 404 (`start-server.mjs` запускает
   `medusa start` именно из `.medusa/server`). Тот же порядок в `deploy-vps.sh`.
6. **Миграции всегда**: `medusa db:migrate`, `setup-reviews.ts`, `setup-decimal-attributes.ts`.
   Прод их не запускает — стенд обязан идти впереди прода. Сид только по `TAMIR_ALLOW_SEED=1`.
7. `check-email.ts` (STARTTLS + auth к Mailpit), затем создание staging-администратора,
   если в `"user"` нет адреса `staging-admin@tamir.local` (пароли прода анонимизация сняла,
   так что вход в админку с прода не работает; креды в `secrets/staging-admin.txt`).
8. `activate-staging-release.sh`: переключение pm2 на релиз, health-проверки
   (`http://127.0.0.1:9000/health`, `http://127.0.0.1:3000/robots.txt`, `/sitemap.xml`),
   публичные `https://test-api.tamir.rs/health` и `https://test.tamir.rs/robots.txt` — только
   при наличии маркера туннеля. При сбое — откат на экосистему из `backups/<id>` и `pm2 save`.
9. `scripts/staging-smoke.sh` как финальная проверка выпуска.

Turnstile: bootstrap требует sitekey (`--turnstile-site-key <key>` или env
`TAMIR_TURNSTILE_SITE_KEY`). Ключ должен быть создан для `test.tamir.rs` — прод-виджет не
подойдёт, Cloudflare отклоняет hostname. Если виджета ещё нет, `--allow-missing-turnstile`
пишет `staging-placeholder-sitekey-00000000`; гейт `check-review-config.cjs` такой placeholder
пропускает, но CAPTCHA в регистрации/логине с ним работать не будет — это фиксируется в отчёте.
Сменить sitekey «на живой» нельзя: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` впекается в бандл витрины при
сборке, поэтому после записи настоящего ключа в `secrets/turnstile-site-key` и `secrets/frontend.env`
нужен новый деплой. Секретный ключ читается в рантайме — его достаточно положить в
`secrets/turnstile-secret-key` и `secrets/backend.env`.

### Rollback and Recovering a Failed Release

Откат стенда — это обычный деплой более старого релиза, отдельного скрипта нет:

```bash
sudo -u actions-runner bash scripts/deploy-staging.sh <40-hex SHA>
```

или ручной запуск workflow **Deploy to Staging** (`workflow_dispatch`) с полем `sha`. Раннер принимает
такой коммит, потому что гейт требует лишь быть предком `origin/main` — старый коммит `main` ему
удовлетворяет; для коммита вне `main` нужен `TAMIR_ALLOW_NON_MAIN=1`. Перед активацией снимаются
`pg_dump` базы и экосистема pm2 текущего релиза в `backups/<id>`.

Два ограничения, измерены прогоном 16.11:

- **Авто-отката после переключения `current` нет.** Шаги 1-8 откатываются сами (сбой до активации или
  провал health-проверок шага 8 возвращают экосистему из `backups/<id>`), а вот падение
  `scripts/staging-smoke.sh` (шаг 9) — нет: релиз уже активирован и продолжает работать. Стенд
  возвращают повторным деплоем актуального SHA.
- **Смоук старого релиза краснеет на проверках инфраструктуры**, которых не было в контракте на дату
  этого релиза — доступность Mailpit на `0.0.0.0:8025` и `MP_UI_AUTH`. Это не поломка стенда: при
  откате смотреть нужно публичные URL, `pm2 list` и локальные health/robots, а не зелёный смоук.

Замер 16.11: `workflow_dispatch` по старому SHA `96c205f` → активирован релиз
`20261116T231751Z-96c205f65cf9`, `https://test.tamir.rs` и `https://test-api.tamir.rs` отвечают 200,
смоук красный на двух проверках (обе про Mailpit); повторный `workflow_dispatch` на `218d8fb` — все
проверки зелёные. Кандидат на доработку: откатывать `current` при падении смоука.

## Checks and Diagnostics

```bash
sudo -u actions-runner bash scripts/staging-smoke.sh   # полная проверка стенда
cd /opt/tamir-staging/repo && sudo -u actions-runner docker compose -f docker-compose.staging.yml ps
sudo -u actions-runner pm2 list && sudo -u actions-runner pm2 logs tamir-backend --lines 100 --nostream
curl -fsS http://127.0.0.1:9000/health
curl -I http://127.0.0.1:3000/robots.txt
curl -fsS https://test-api.tamir.rs/health    # только когда поднят туннель
```

pm2 — демон пользователя `actions-runner` (`PM2_HOME=/home/actions-runner/.pm2`); команды вида
`sudo pm2 …` показывают пустой root-набор и правильную картину не дают. Autostart после перезагрузки
обеспечивает systemd-юнит `pm2-resurrect.service`.

Smoke проверяет контейнеры и их healthcheck, «порты инфраструктуры только на loopback» (с
исключением закрытого паролем `8025`), pm2-процессы и их рабочие каталоги, локальные
health/robots/sitemap, витринный API с publishable key из staging-БД, почтовый тракт (отправка +
приём в Mailpit под `MP_UI_AUTH`, `401` без токена и доступность веб-почты с адреса домашней сети)
и публичные HTTPS при выпущенном туннеле.

## What the Staging Environment Does Not Do

- Не трогает прод: ни БД, ни Redis, ни почту, ни платежи, ни DNS `tamir.rs`/`api.tamir.rs`.
- Не деплоит прод и не запускает прод-скрипты; прод-деплой — отдельный ручной workflow.
- Не публикует SMTP, базу, Redis или админку наружу (доступ к ним — только с машины или туннеля).
  Веб-почта Mailpit — единственное сетевое исключение: она видна только из домашней сети и только
  под HTTP Basic; публичного адреса у неё нет.
- Не хранит прод-дампы и секреты в Git.

## Typical Failures

| Симптом | Причина / что делать |
| --- | --- |
| `git fetch origin main не вышел ни разу` | GitHub отклонил deploy key (измерено на проде 04.11). Повтор запуска позже; при регулярных отказах — перевыпустить deploy key |
| `Коммит <sha> не входит в origin/main` | так и должно быть: runner принимает только код из `main`. Для разового эксперимента — ручной запуск с `TAMIR_ALLOW_NON_MAIN=1` |
| `Нет sitekey Turnstile` | создать виджет для `test.tamir.rs` и перезапустить bootstrap с `--turnstile-site-key` |
| STARTTLS-ошибка при `check-email.ts` | в экосистеме релиза потерян `NODE_EXTRA_CA_CERTS`, или сертификат Mailpit пересоздан без `--force-secrets`-синхронизации |
| `staging-mail-check.ts` падает с `Mailpit API ответил 401` | пароля `MP_UI_AUTH` нет в окружении проверки: smoke читает его из `secrets/docker.env` и отдаёт в `STAGING_MAILPIT_AUTH`; при ручном запуске передать ту же пару `user:pass` |
| Веб-почта не открывается с ноутбука (`http://<IP>:8025`) | порт опубликован на `127.0.0.1` (проверить `ss -ltn \| grep 8025` — должен быть `0.0.0.0:8025`), пароль в `secrets/docker.env` отсутствует (bootstrap/smoke на этом и падают), или контейнер не пересоздан после правки Compose: `docker compose -f docker-compose.staging.yml up -d mailpit`. Если на машине включён файрвол, он обязан пускать `8025/tcp` из домашней подсети |
| Нет publishable key | в новой базе его ещё нет: `TAMIR_ALLOW_SEED=1 scripts/deploy-staging.sh <sha>` или файл `secrets/publishable-key` |
| `/sitemap.xml` отвечает 500, в логе витрины `SyntaxError: Unexpected token '<'` | витрина получает от API ошибку вместо JSON. Чаще всего в `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` попал `api_key.id` (`apk_...`) вместо токена `api_key.token` (`pk_...`). Проверка: `curl -H "x-publishable-api-key: pk_..." https://test-api.tamir.rs/store/regions`. Лечится повторным деплоем — ключ перечитывается из БД, но витрину нужно пересобрать (NEXT_PUBLIC_* впекаются в бандл) |
| Публичные URL падают, локальные живые | туннель не поднят/не прикреплён: `staging-tunnel.sh status`, `systemctl status tamir-staging-tunnel` |
| Cloudflare отдаёт 522 | в DNS у `test.*` оказалась A-запись вместо CNAME на `<id-туннеля>.cfargotunnel.com`. Починка: `sudo bash scripts/staging-tunnel.sh dns` (он всегда с `--overwrite-dns`) |
| `https://test-api.tamir.rs/` отдаёт 404 `Cannot GET /` | это не сбой: у Medusa нет корневой страницы, прод `https://api.tamir.rs/` ведёт себя так же. Живость API — `/health` (200), данные — `/store/products` с заголовком `x-publishable-api-key: pk_...`, админка — `/app` |
| `Процессы pm2 работают не в каталоге релиза` | pm2 поднят из другого релиза или `pm2 jlist` пуст: `pm2 jlist` глазами, затем повторный `scripts/deploy-staging.sh <sha>` |
| Картинки 404 на `https://test-api.tamir.rs/static/...` | медиа-симлинк создан до `medusa build` (тот пересоздаёт `.medusa/server`) или медиа не перенесены в `shared/uploads`. Проверка: `readlink -f <release>/backend/.medusa/server/static` → должен быть `/opt/tamir-staging/shared/uploads/static`; `ls shared/uploads/static | wc -l`. Если симлинк на месте, а 404 — в БД остались продные префиксы: прогнать `scripts/sql/staging-anonymize.sql` |
| Капча отвечает «Капча не удалась», ключи на стенде есть | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` впекается в бандл витрины при сборке: если стенд собран до записи настоящего sitekey, в `.next` лежит `staging-placeholder-sitekey-00000000`. Проверка: `grep -rlF "$(cat /opt/tamir-staging/secrets/turnstile-site-key)" <release>/frontend/.next | wc -l` (0 = нужен новый деплой). Второе место: в Cloudflare у sitekey в Allowed domains обязан быть `test.tamir.rs` |
| Смоук красный сразу после отката на старый релиз | контракт инфраструктуры (`8025` на `0.0.0.0` + `MP_UI_AUTH`) появился позже этого релиза, поэтому проверки Mailpit падают, хотя витрина и API живые (200). Ориентироваться на `pm2 list`, локальные health/robots и публичные URL; авто-отката после переключения `current` нет — стенд возвращают деплоем актуального SHA |

## Verified Locally and on the Machine

Локально (машина владельца): `node test-support/run-tests.mjs --no-db` — 84/84, включая
`backend/tests/staging-contract.test.cjs` (контракт стенда с продуктовым кодом: SMTP-контракт,
генерируемая экосистема, гейт конфигурации, запрет прод-адресов, периметр веб-почты — 8/8);
`bash -n` по всем
`scripts/*.sh` и `scripts/lib/*.sh`; `npx tsc --noEmit -p tsconfig.json` по `backend`;
гварды `test-support/verify-deploy-pin.mjs`, `verify-deploy-dispatch.mjs`, `verify-deploy-staging.mjs`.

На стенде подтверждено фактическим прогоном: `npx medusa user` в собранном релизе создаёт
администратора с хешем пароля (`provider_identity.provider_metadata`), вход в админку
`https://test-api.tamir.rs/app` работает; `NODE_EXTRA_CA_CERTS` действует в `NODE_ENV=production`
(без него `staging-mail-check.ts` падает с `CODE_SEND_FAILED`, с ним — письмо принимается Mailpit);
порт 587 доступен. Веб-почта: после дописи `MP_UI_AUTH` и пересоздания контейнера `ss -ltn` даёт
`0.0.0.0:8025`, UI и API без пароля отвечают `401`, с паролем — `200`, а `587`/`5432`/`6379`/`3000`/`9000`
остались на loopback; с рабочего компьютера вход в `http://<IP стенда>:8025` работает. Полный смоук
релиза (`scripts/staging-smoke.sh`) — все проверки зелёные. Откат проверен отдельным прогоном 16.11
(замеры — в «Rollback and Recovering a Failed Release»): активация старого релиза даёт 200 на публичных
URL, повторный деплой актуального SHA возвращает зелёный смоук. Медиа на стенде пересчитаны 16.11 и
17.11: 922 файла в `shared/uploads/static`, по 8 картинкам и 4 баннерам `curl` отвечает 200, ссылок на
прод-хосты в `image.url` не осталось; одна residual-строка в `tamir_banner_media` (см. раздел про дампы).
Раннер и pm2 на машине работают под `actions-runner` — подтверждено 17.11:
`systemctl show actions.runner.Ascaronus-Tamir-Balkan.tamir-staging-hp-mini.service -p User` отвечает
`User=actions-runner`. Осталось не проверенным: реактивация pm2 после перезагрузки машины (юнит
`pm2-resurrect.service` настроен, перезагрузку не выполняли).

## Доступ к админке для E2E-38

Войдите под штатным администратором QA и откройте **Customers → зарегистрированный покупатель → Доступ к админке**. Стенд использует штатную роль администратора. Перед E2E-38 разверните backend и витрину одной версии и примените штатный шаг `setup-reviews` для таблицы одноразовых кодов. Браузер обращается к `NEXT_PUBLIC_MEDUSA_BACKEND_URL`, а `STORE_CORS` должен включать точный origin витрины стенда. [Инструкция администратора](CUSTOMER-ADMIN-ACCESS.md).
