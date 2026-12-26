# Environment

[Configuration checklist](#configuration-checklist) · [Backend: backend/.env](#backend-backendenv) · [Frontend: frontend/.env.local](#frontend-frontendenvlocal) · [Staging mail and release variables](#staging-mail-and-release-variables) · [Changes on the VPS](#changes-on-the-vps)

## Configuration checklist

Для первого локального запуска нужны три файла. Начните с примеров в том же каталоге. Сохраняйте существующие настройки. Образец не содержит готовых данных доступа.

| Где | Что настраивается | Как обнаружить ошибку |
| --- | --- | --- |
| [`.env` в корне](../.env.example) | Локальная инфраструктура Docker Compose | Подключение backend к локальной базе не проходит |
| [`backend/.env`](../backend/.env.example) | База, Redis, сессии, интеграции | Проверить запуск API, затем журнал конкретной операции |
| [`frontend/.env.local`](../frontend/.env.example) | Публичный адрес, адрес Medusa, ключ канала | Сравнить запрос на сервере и запрос из браузера |

Значения ниже — примеры для разработки. Реальные `.env`, ключи, пароли и дампы нельзя добавлять в Git. Оба приложения получают собственное окружение; `NEXT_PUBLIC_*` становится доступным браузеру.

Правила хранения, резервного копирования и замены значений: [SECRETS.md](SECRETS.md). В Git хранятся только пустые `.env.example`. Для Compose нужен отдельный корневой `.env` с `POSTGRES_PASSWORD`; он не загружается автоматически в backend.

## Backend: `backend/.env`

```dotenv
DATABASE_URL=postgres://medusa:REPLACE_WITH_URL_ENCODED_DATABASE_PASSWORD@127.0.0.1:5432/medusa-v2
REDIS_URL=redis://localhost:6379
STORE_CORS=http://localhost:3000
ADMIN_CORS=http://localhost:9000
AUTH_CORS=http://localhost:3000,http://localhost:9000
JWT_SECRET=REPLACE_WITH_LOCAL_RANDOM_SECRET_AT_LEAST_32_CHARACTERS
COOKIE_SECRET=REPLACE_WITH_ANOTHER_LOCAL_RANDOM_SECRET
MEDUSA_PUBLIC_BACKEND_URL=http://localhost:9000
```

Пароль в `DATABASE_URL` должен соответствовать паролю роли БД. JWT и cookie требуют отдельных случайных значений длиной не менее 32 символов; пустые и шаблонные значения останавливают запуск и сборку. Секреты для новой установки генерируются отдельно; существующие production-секреты заменяются согласованно, а не случайно при обычном обновлении. Изменение `POSTGRES_PASSWORD` в Compose не меняет пароль уже созданной роли БД.

| Переменная | Назначение |
| --- | --- |
| `DATABASE_URL`, `REDIS_URL` | База и Redis |
| `STORE_CORS`, `ADMIN_CORS`, `AUTH_CORS` | Разрешённые origin витрины, админки и auth |
| `JWT_SECRET`, `COOKIE_SECRET` | Секреты существующей аутентификации |
| `MEDUSA_PUBLIC_BACKEND_URL` | Публичный origin для local file provider, production `https://api.tamir.rs` |
| `COOKIE_SECURE` | Флаг `Secure` у auth cookie. По умолчанию включён при `NODE_ENV=production` (`https://tamir.rs`, `https://api.tamir.rs`) и выключен в остальных средах. `false` допустим только для локального хоста без HTTPS |
| `GOOGLE_TRANSLATE_API_KEY` | Необязательный серверный ключ перевода товаров, опций и категорий |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Почта: код регистрации/сброса и welcome email; порты 587 или 465 |
| `TURNSTILE_SECRET_KEY`, `TURNSTILE_HOSTNAMES` | Серверная проверка CAPTCHA; рабочие домены витрины |
| `QA_CAPTCHA_BYPASS_TOKEN`, `QA_CAPTCHA_BYPASS_HOSTNAMES` | Только неком-продакшн стенды: сквозные автотесты (регистрация, сброс пароля, отзыв) проходят проверку CAPTCHA, передавая поле `_qa_captcha_bypass` с этим токеном. Обход включается только когда заданы обе переменные и хост запроса перечислен явно; для `tamir.rs` и `www.tamir.rs` он закрыт при любой конфигурации. По умолчанию не задано — механизм выключен |
| `REVIEW_RATE_SECRET` | Необязательный отдельный секрет HMAC; иначе используется `JWT_SECRET` |
| `CHAT_ENCRYPTION_KEY` | Ключ AES-256-GCM для секретов провайдеров чата, которые лежат в таблице `tamir_chat_secret`: ровно 64 hex-символа (32 случайных байта). Без корректного ключа запись секрета возвращает `503 CHAT_ENCRYPTION_KEY_REQUIRED`, открытый текст в базу не попадает. Резервная копия БД без этого ключа секреты чата не восстанавливает |
| `CHAT_ADMIN_EMAILS` | Bootstrap-адреса менеджера чата через запятую (сверх Medusa-сессии и ролей viewer/operator/manager). Fallback: `BANNER_ADMIN_EMAILS`, затем `admin@tamir.local` |
| `STORE_LOCALE_CODES` | Только скрипт подготовки локалей; по умолчанию `en,sr,sr-RS`. Витрина использует фиксированные `sr-RS`/`en` |
| `ROZETKA_STOCK_LOCATION_ID` | Предпочитаемый склад импорта; проверьте выбор в форме |
| `MEDUSA_BACKEND_HOST`, `MEDUSA_BACKEND_PORT` | Только прод-старт (`backend`, `npm start`): адрес и порт, на котором слушает Medusa. Значения по умолчанию — `127.0.0.1:9000`: публичный вход — за nginx (`api.tamir.rs`). Менять только если витрина и API живут на разных узлах |

Другие `ROZETKA_*` относятся к [CLI-режиму](IMPORT-MODES.md), а не к сохранённым настройкам страницы админки.

Настройки чата и токены провайдеров (Telegram, форум-темы, уведомления, ключ перевода чата) не являются
обязательными переменными окружения: они лежат в БД (`tamir_chat_settings`, `tamir_chat_secret`) и
заполняются на страницах админки, а токен Telegram читается только из базы. `TELEGRAM_*`-переменных в
конфигурации нет. Перевод чата берёт ключ Google из базы, а при его отсутствии использует
`GOOGLE_TRANSLATE_API_KEY` — тот же ключ, что и перевод каталога. Подробности: [TAMIR Chat](TAMIR-CHAT.md).

### Password gate for a closed stand (`guard`)

Включается только когда в окружении бэкенда есть оба значения; без них бэкенд
ведёт себя как раньше и никаких проверок не делает.

| Переменная | Что делает |
|---|---|
| `GUARD_PASSWORD_SHA256` | SHA-256 hex общего пароля стенда. Ровно 64 символа. Сам пароль нигде не хранится. |
| `GUARD_COOKIE_SECRET` | HMAC-ключ подписи cookie `tamir_guard` (минимум 32 символа). Меняется вместе с паролем. |
| `GUARD_ALLOW_CIDRS` | Список CIDR через запятую, которые проходят без пароля. На стенде `100.64.0.0/10` (Tailscale). Loopback (`127.0.0.0/8`, `::1`) пропускается всегда и вне списка. |
| `GUARD_SERVICE_TOKEN` | Секретный заголовок `x-tamir-guard`, которым **витрина** (её серверные вызовы) обходит гейт: Next.js ходит в бэкенд с того же публичного IP, что и браузер, поэтому по IP его не отличить. Значение длиннее 16 символов, совпадает в `secrets/backend.env` и `secrets/frontend.env`. В `NEXT_PUBLIC_*` не попадает — в браузере заголовка нет. |

Поведение: HTML-запросы получают страницу ввода пароля, JSON/API — `401
GUARD_PASSWORD_REQUIRED`; логин `POST /guard/login` отдаёт cookie `tamir_guard`
(7 дней), `POST /guard/logout` снимает её. `/health` и `/assets/guard/*`
публичные. Ставится в `backend/src/api/middlewares.ts` последним, то есть после
CORS и `express.json()`.

## Frontend: `frontend/.env.local`

```dotenv
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_REPLACE_WITH_STORE_PUBLISHABLE_KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_TURNSTILE_SITE_KEY=REPLACE_WITH_SITE_KEY
```

`GUARD_SERVICE_TOKEN` (без префикса `NEXT_PUBLIC_`) добавляется только на закрытом
стенде и только в файл секрета `secrets/frontend.env`: его читают серверные роуты
`frontend/src/lib/guard-headers.ts`, а в браузер он попасть не должен. Префикс
`NEXT_PUBLIC_` превратил бы обход гейта в публичный пароль.

Для production: API `https://api.tamir.rs`, origin витрины `https://tamir.rs`, реальные publishable/Turnstile site keys. Publishable key привязывается к каналу продаж. Admin secret key вместо него использовать нельзя.

`NEXT_PUBLIC_SITE_URL` вшивается в бандл при сборке и участвует в проверке Origin у POST-запросов
чата ([TAMIR Chat](TAMIR-CHAT.md)), поэтому в релизе прода в ней должно быть `https://tamir.rs`,
а не локальный адрес из `frontend/.env.example`. Переменные процесса перекрывают `.env`-файлы
Next. Прод-скрипт `scripts/deploy-vps.sh` теперь явно задаёт `https://tamir.rs` в окружении нового
frontend-процесса **до сборки**, даже если старый PM2 или скопированные env-файлы содержат localhost.
Это же окружение используется при запуске. Прежняя конфигурация сохраняется в бэкапе для отката;
исходные env-файлы не переписываются. При ручной сборке вне этого скрипта проверьте значение сами.
Скрипт стенда не меняется и сохраняет `https://test.tamir.rs`. SEO-адреса (canonical, hreflang, sitemap и URL в JSON-LD) отдельно закреплены за `https://tamir.rs` в `PUBLIC_SITE_ORIGIN`: ошибочное значение окружения не должно публиковать localhost или стенд как адрес магазина. Это не меняет Origin-проверку API чата и адреса навигации стенда.

`TAMIR_PRIVACY_EMAIL` — серверная почта для публичной политики конфиденциальности. Старые `TAMIR_SELLER_*` / `TAMIR_TERMS_PUBLISHED` не включают реквизиты в текущие terms; см. [правовой статус документов](LEGAL-AND-COOKIES.md).

Адрес прод-прослушивания витрины задаёт скрипт `start` в `frontend/package.json` (`next start -H 127.0.0.1`), а не `.env.local`: CLI-флаг `-H` перекрывает `HOSTNAME` из PM2-экосистемы, поэтому в `ecosystem.config.cjs` и в `.env.local` переменных `HOSTNAME`/`PORT` для биндинга держать не нужно. Публичный вход — за nginx (`tamir.rs`); то же правило для API — `backend/scripts/start-server.mjs` передаёт `-H` в `medusa start`.

## Staging mail and release variables

[Проверка почты](../backend/src/scripts/staging-mail-check.ts) использует STAGING_MAILPIT_API_URL (по умолчанию http://127.0.0.1:8025), STAGING_MAIL_CHECK_TO (по умолчанию `staging-smoke@tamir.local`) и STAGING_MAILPIT_AUTH при защите Mailpit. При 401 проверьте соответствие учётных данных настроенному Mailpit. Значение секрета не публикуйте.

Переменные TAMIR_SOURCE, TAMIR_RELEASE и TAMIR_BACKUP формируют скрипты развёртывания. Не копируйте пути отдельного релиза в настройки витрины. STAGING_SHARED_UPLOADS относится к общим медиа стенда. См. [устройство стенда](STAGING.md) и [различия при выпуске](RELEASE-CHECKLIST.md).

## Changes on the VPS

Источники конфигурации находятся в `/root/tamir_balkan/backend/.env` и файлах окружения frontend. Работающие PM2-процессы используют отдельный релиз; простой `export` в SSH не гарантирует постоянную конфигурацию. Деплой сохраняет окружение PM2, копирует файлы env и собирает новый релиз. Уже существующее значение PM2 может иметь приоритет над одноимённым значением файла: при изменении проверьте оба источника без вывода секретов в логи.

После изменения публичных frontend-переменных нужна новая сборка. После изменения серверного ключа перевода нужен перезапуск backend с актуальным окружением/новый релиз; проверьте доступность кнопки и результат одного перевода. Не подставляйте ключ как текст-подсказку `read -rsp`: ключ должен быть значением переменной. Удобнее редактировать защищённый env-файл на сервере.

GitHub Actions использует secrets `VPS_HOST`, `VPS_PORT`, `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS`; они не заменяют окружение приложения. [Деплой](../DEPLOY.md) · [Email](EMAIL.md) · [CAPTCHA](REVIEWS.md).
