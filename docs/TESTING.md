# Verifying Changes

[Select a check](#select-a-check) · [Current CI Matrix](#current-ci-matrix) · [SEO Regression](#seo-regression) · [Historical CI Baseline](#historical-ci-baseline) · [Frontend](#frontend) · [Backend](#backend) · [Test Catalog](#test-catalog)

Команды запускаются из указанного каталога. CI-конфигурация — [verify.yml](../.github/workflows/verify.yml); это источник точного списка обязательных проверок. Матрица Node: 20.20.2 и 24.
Обязательные правила написания и изменения тестов (в том числе для AI-агентов) — [TESTING-RULES.md](TESTING-RULES.md).

## Select a check

Для ручной проверки используйте [план по рискам](QA-PLAYBOOK.md#risk-based-selection). Для автоматической начните с изменённого слоя. Сверьте соседний слой, если меняется формат данных или действие с записью.

| Что изменилось | Первая проверка | Что она не подтверждает |
| --- | --- | --- |
| Компонент и клиентский код | В корне `npm --prefix frontend test` | Реальный браузер и подключение к магазину |
| Серверная логика без БД | В корне `npm --prefix backend run test:cjs -- --no-db` | Запись в PostgreSQL и выполнение HTTP-маршрута |
| Доступы и сохранение данных | [Изолированная БД](TESTING-RULES.md#4-database-and-environment) и наборы SQL/HTTP | Отображение результата на витрине |
| Покупка, письмо, чат | [Внешние E2E](https://github.com/Ascaronus/Tamir-QA-Automation) и [ручная сверка](QA-PLAYBOOK.md#worked-example) | Проверку каждой ветки серверной логики |

## Current CI Matrix

[Verify](../.github/workflows/verify.yml) выполняет две последовательные проверки на Node 20.20.2 и 24. Очередь verify-global общая. Состояние queued у второго задания ожидаемо. Предел времени для одного задания — 30 минут. Проверка PR обязательна и для документации. При push в main изменения только в docs/, openspec/ и Markdown исключены из автозапуска.

| Область | Набор на 26 декабря 2026 | Запуск |
| --- | --- | --- |
| Витрина | 53 файла tests/*.test.mjs | В frontend выполнить `npm test` |
| Собранная витрина | Локальные маршруты, заголовки, JSON-LD, 404 и Open Graph | После сборки в frontend выполнить `node test-support/verify-localized-routes.mjs` |
| Backend без БД | 24 файла *.test.cjs | В backend выполнить `npm run test:cjs -- --no-db` |
| SQL | 13 файлов *.integration.cjs | Изолированная база и `npm run test:cjs -- --db-only` |
| HTTP | 13 файлов Jest | Изолированная база и `npm run test:integration:http` |
| Импорт | tests/rozetka-native.ts | Выделенная БД импорта, см. порядок ниже |
| Jest unit | [public-backend-origin.unit.spec.ts](../backend/src/utils/chat/__tests__/public-backend-origin.unit.spec.ts) | Отдельно в backend выполнить `npm run test:unit`. В verify.yml этот npm-скрипт не вызывается. |

Количество файлов не равно количеству тестов. Перед SQL и HTTP обязательно сверить [ограничения](TESTING-RULES.md). Серверные проверки и браузерный E2E имеют разное покрытие.

## SEO Regression

1. На /rs и /en проверьте единственный H1 и разметку WebSite с publisher. В обеих локалях проверьте адрес Open Graph и canonical для cookies, privacy и terms.
2. Для карточки с категорией и без неё сравните видимую цепочку с BreadcrumbList. Параметр v_id оставьте в ссылке на выбранный вариант, но исключите из canonical и последнего item. Проверьте [регрессию](../frontend/tests/english-routing.test.mjs).
3. Измените входные данные только в фикстуре. После изменения названия или описания старый редакторский заголовок не должен применяться. Убедитесь, что карточка с незавершённым переводом EN закрыта от индексации.
4. Проверьте неизвестный адрес. Ожидаются 404 и noindex без противоречащего index. На странице существующей пагинации должен быть номер страницы в title.
5. Пройдите [проверку релиза](RELEASE-CHECKLIST.md) и сценарий [от корзины до уведомлений](CHECKOUT.md).

## Historical CI Baseline

Снято 2026-10-26 через `gh run list --workflow=verify.yml --limit 3` и GitHub API (`/actions/runs/{id}/jobs`). Все три последних прогона — `success`; длительность джоба `verify` от старта до завершения:

| Прогон | Событие / ветка | Node 20.20.2 | Node 24 |
|---|---|---|---|
| #143 | PR `chore/setup-openspec` | 3 мин 38 с | 2 мин 47 с |
| #142 | push `main` (merge PR #33) | 3 мин 56 с | 3 мин 59 с |
| #141 | PR `fix/dialog-backdrop-reviews` | 2 мин 51 с | 3 мин 05 с |

Типичный диапазон — 3–4 минуты на джоб. Эти числа — ориентир для сравнения после перевода CI на discovery-helper; они не являются SLA.

После перевода на discovery-helper (прогон #145, ветка `chore/modernize-existing-tests`, обе джобы `success`): Node 20.20.2 — 4 мин 19 с, Node 24 — 4 мин 12 с. Прирост ~30–40 с на джоб объясняется новыми шагами: изолированный `_import_test`-прогон `rozetka-native.ts` (создание БД, `db:migrate`, `setup-reviews`, exec) и Jest-шаг `test:integration:http`; артефакты отчётов — `test-reports-node-*` (junit XML + jest JSON, `retention-days: 14`).

Контрольный замер 03.11 (run `main` `41686882135`, мерж #74; `gh api .../actions/runs/{id}/jobs`): `verify (20.20.2)` — 5 мин 48 с, `verify (24)` — 3 мин 42 с, суммарно прогон 9–11,5 минут (PR-прогоны тех же дней — 10 м 53 с и 11 м 34 с). Числа выше (26–27.10) больше не ориентир: с переводом матрицы в общую очередь `verify-global` (`max-parallel: 1`) джобы идут строго последовательно, и полное время прогона — сумма двух джобов. Эти числа по-прежнему не SLA.

## Frontend

```bash
cd frontend
npm ci
npm test
npm run lint -- --quiet
npm run build
node test-support/verify-localized-routes.mjs
```

`npm test` подключает TypeScript loader (нужен установленный dev-пакет `typescript`
из `npm ci`) и запускает `tests/*.test.mjs`. Замер 03.11: 42 файла, 280 тестов, все проходят;
число не является контрактом и меняется вместе с набором тестов; точный список обязательных прогонов — в CI.

Production-route script поднимает собранный Next на `127.0.0.1:3137` и проверяет языковые заголовки, `/rs`/`/en`, корень (постоянный `308` на `/rs` без `Vary` по `Accept-Language`/cookie) и cookie, private noindex, новые сербские служебные URL, старые 308-переходы и публичный origin за reverse proxy. Перед подъёмом сервера он выполняет статическую фазу — сверку симметрии дерева маршрутов `en/*` ↔ корневых (работает без сборки и падает на асимметрии). Он завершает свой процесс после проверки. Не запускайте его поверх другого процесса на том же порту.

## Backend

Тесты исполняет discovery-helper `test-support/run-tests.mjs` (`npm run test:cjs`). Он сам находит `tests/*.test.cjs`
и `tests/*.integration.cjs` и делит их на категории «нужна БД» и «без БД» — при добавлении нового тестового файла
команды и workflow править не нужно.

```bash
cd backend
npm ci
npm run test:cjs -- --list                       # полный список найденных файлов и категорий
npm run test:cjs -- --no-db                      # тесты без БД
npm run test:cjs -- --junit-dir=reports          # все тесты, JUnit XML в backend/reports/
npm run build
```

SQL-интеграции требуют **отдельную тестовую PostgreSQL-базу**, переданную как `TEST_REVIEWS_DB_URL`
(имя базы обязано заканчиваться на `_test`/`_tests`):

```bash
# Из backend/, TEST_REVIEWS_DB_URL уже экспортирован для отдельной тестовой БД.
npm run test:cjs -- --db-only --junit-dir=reports
```

`test-support/guard-env.cjs` отказывает в запуске БД-тестов, если любая строка подключения ведёт на базу с именем
без `_test` (`exit 2`, до первого запроса); тот же гард вызывается из Jest-setup (`integration-tests/setup.js`)
и отдельным CI-шагом. Не используйте production DATABASE_URL: тесты готовят и изменяют свои данные/схемы.
CI создаёт отдельный PostgreSQL service. Независимость порядка файлов проверена флагом `--reverse`:

```bash
npm run test:cjs -- --db-only --reverse --junit-dir=reports-rev
```

`npm run test:integration:http` — отдельная Jest HTTP-суита (`medusaIntegrationTestRunner`); ей нужны PostgreSQL-сервер
через `DB_HOST`/`DB_USERNAME`/`DB_PASSWORD`/`DB_PORT` (runner сам создаёт временные базы `medusa-*-integration-*`)
и Redis (`REDIS_URL`). Она не заменяет регрессии из `tests/`. `DB_HOST` должен быть `localhost`:
`@medusajs/test-utils` включает SSL для любого другого хоста, что не работает со стандартной локальной PostgreSQL.

Нативный import workflow проверяется `tests/rozetka-native.ts` только в специальной базе с суффиксом `_import_test`;
порядок — в [ROZETKA-ADMIN-IMPORT.md](ROZETKA-ADMIN-IMPORT.md) с дополнением для чистой базы: между
`npx medusa db:migrate` и `npx medusa exec ./tests/rozetka-native.ts` выполните
`npx medusa exec ./src/scripts/setup-reviews.ts` — схемы `tamir_product_url` и отзывов создаются этим скриптом,
а не миграциями.

### Backend CI Steps (`verify.yml`)

1. `node test-support/guard-env.cjs --require-env` — самопроверка: окружение содержит только тестовые базы (`review_test`).
2. `npm run test:cjs -- --no-db --junit-dir=reports` — unit/handler-тесты без БД.
3. `tests/rozetka-native.ts` на отдельной базе `tamir_balkan_import_test`: `createdb` → `npx medusa db:migrate` →
   `npx medusa exec ./src/scripts/setup-reviews.ts` → `npx medusa exec ./tests/rozetka-native.ts`.
4. `npm run test:cjs -- --db-only --junit-dir=reports` — SQL-интеграции против `review_test`.
5. `npm run test:integration:http -- --json --outputFile=reports/jest-http.json` — Jest HTTP-суита.
6. `npm run build` в backend, включая prebuild и postbuild.
7. `actions/upload-artifact` — каталог `backend/reports/` (JUnit XML от `node --test` и JSON от Jest), `retention-days: 14`.

В каждом задании доступны PostgreSQL 16 и Redis 7. После этапа отчётов workflow вызывает проверки dispatch, синтаксиса shell, закрепления SHA, production-chat, деплоя стенда и привязки портов из [test-support](../test-support).

## Test Catalog

Слой: `unit` — чистые функции/модули; `handler` — обработчик маршрута без сетевого HTTP (фейковые `req/res` либо `NextResponse`); `component` — логика UI на harness; `db-integration` — реальная PostgreSQL; `http-integration` — реальный HTTP в процессе; `scenario` — скриптовый сценарий на одноразовой базе. Имя с ⚠ не означает сетевой/реальный слой — смотри колонку границ.

### Frontend (`frontend/tests/`, 53 files)

Среда: `node --test` + TypeScript loader (`test-support/register.mjs`); браузер, dev/live-сервер и реальная Medusa не участвуют.

| Файл | Слой | Границы (изолировано) | Что доказывает |
|---|---|---|---|
| account-recovery.test.mjs | unit | Medusa API, почта | Логика восстановления пароля (запросы, коды) |
| admin-panel-link.test.mjs | компонент + handler | Проверка доступа и сессия подменены | Показ ссылки Medusa после подтверждения прав и переход в нужное окружение |
| admin-option-translations.test.mjs | handler | Сеть, БД (через `next/server`) | Перевод опций в admin-маршруте |
| banner-admin.test.mjs | handler | admin API, БД (harness) | Баннеры в админке: превью несохранённой формы без публикации, Save Draft, публикация только с подтверждением |
| banner-carousel.test.mjs | unit + компонент (harness) | таймеры, pointer/touch-события | Герой-карусель: неизменяемость общего источника превью, цикличность ротации, пауза (hover/focus/скрытая вкладка/reduced motion/autoplay off), свайп, индикаторы, превью одного неактивного черновика |
| banner-device-preview.test.mjs | unit + компонент (harness) | `ResizeObserver` подменён, React-хуки через harness | Превью баннера в админке (`device-preview.tsx`): storefront-отступы по выбранной ширине устройства (320…2560), вписывание превью в узкий viewport админки без смены макета устройства, отслеживание высоты контента и отключение наблюдателя |
| browser-locale.test.mjs | unit | — | Выбор локали по cookie/Accept-Language |
| cart-client.test.mjs ⚠ | unit | Medusa SDK, HTTP/fetch, storage | Добавление/замена/удаление позиций, гонки создания корзины; живое поведение корзины — нет |
| cart-confirmation.test.mjs | unit | Платёж/почта | Сборка receipt подтверждения, «Ukupno» |
| cart-decrease-stock.test.mjs | компонент (harness) | `CartProvider`-запросы подменены, таймеры | Кнопка «минус» в корзине: при любой исходной quantity и остатке отправляется валидная новая quantity, при единице кнопка блокируется, позиции не удаляются, ошибка и alert не появляются |
| cart-preview.test.mjs | unit + компонент (harness) | таймеры открытия/закрытия, pointer/keyboard | Превью корзины по наведению: задержки и отмена случайного hover, позиция внутри узкого вьюпорта, суммы без пересчёта скидок, тач не открывает |
| cart-remove.test.mjs | компонент (harness) | `CartProvider`, `AuthProvider`, API | Удаление строки корзины: локализованная подпись кнопки, декоративная иконка (`aria-hidden`), удаление правильной позиции |
| catalog-pagination.test.mjs | unit | API | Границы страниц и параметры URL |
| catalog-translations.test.mjs | unit + компонентный рендер (harness) | Реальные `src/messages/en.json`/`sr.json`; API-клиент подменён | Сопоставление переводов при поиске + рендер `CatalogFilters` с реальными en/sr-строками витрины (заголовок, legend, кнопки, labels диалога), параллельно `en`/`sr` (проверяемые ключи различаются в двух языках, sr-редакция латиницей без кириллицы); расхождение строк в `messages/` роняет тест |
| catalog-ui.test.mjs ⚠ | unit | API-клиент (подготовленные ответы) | Фильтры, аргументы URL, свотчи цветов; живые товары/цены — нет |
| checkout-fields.test.mjs | unit | — | Нормализация checkout/profile-полей |
| commerce.test.mjs | unit | — | Цены, product-mapper, схема, варианты, поля |
| cookie-consent.test.mjs | unit + компонент | Модель браузера, без запросов к Google | Согласие и отзыв, основной GA4, выбор контейнера GTM для iOS или Android, запрет рекламы и изоляция стенда от боевого потока и cookie |
| customer-cart.test.mjs | unit + компонент (harness) | `cart-client` подменён, `CartProvider` через harness | Аккаунтная корзина: вход/выход/повторный вход возвращают сохранённые позиции без хранения приватного ID корзины; cleared только успешно claimed guest-указатель (неудачный возврат не создаёт пустую замену); при выходе аккаунт скрывается сразу, поздние ответы после смены аккаунта отбрасываются |
| dialog-backdrop.test.mjs | unit | DOM (фейковый `getBoundingClientRect`) | Закрытие необязательных диалогов кликом по подложке; контент/drag/клавиатура/правая кнопка — не закрывают |
| editorial.test.mjs | unit | Локальная подборка текстов витрины | Проверка пути, языка, контрольной суммы, уникальности и отключения устаревшего варианта |
| english-routing.test.mjs | unit | Сервер (только чистые URL) | Канонический вид `/en`/`rs`-ссылок |
| header-authentication.test.mjs | компонент (harness) | auth API, сессия, `document`/focus | Шапка авторизации: одна авторизационная заявка при повторных отправках, имя пользователя, обрезка длинного имени, `Escape` и нативная модальная фокус-капсула |
| locale-scroll.test.mjs | unit | `document`, `sessionStorage`, scroll | Позиция скролла при смене локали: ожидание layout, очистка эффекта, отсутствие прыжка на чужих страницах и при истёкшем сторадже |
| localized-cart.test.mjs | unit | API | Локализованные URL корзины |
| order-history.test.mjs | unit | API | Маппинг истории заказов |
| password-reset-captcha.test.mjs | handler | Проверка CAPTCHA и отправка кода подменены | Отказ CAPTCHA блокирует отправку кода восстановления, разрешённый QA-запрос проходит отдельно |
| product-feed.test.mjs | handler | Подменён запрос к Medusa | Публичный XML не зависит от локали и cookie. При сбое, редиректе или неполном файле ответ 503 скрывает ошибку источника |
| product-attributes.test.mjs | unit | — | Атрибуты + next-intl на реальных en/sr-сообщениях |
| product-card-colors.test.mjs | unit | — | Цвета карточки и фильтрация |
| product-gallery-swipe.test.mjs | component | React harness, providers, image rendering | Свайпы основной и увеличенной фотографии в SR/EN, границы списка, tap/keyboard, вертикальные и отменённые жесты, multi-touch, смена варианта |
| product-delivery.test.mjs | unit | Store API | Доставка на карточке товара без корзины: живая конфигурация, безопасная деградация при отказе |
| product-reviews.test.mjs | unit | — | Отзывы, модерационные слова |
| product-schema.test.mjs | unit | — | Product JSON-LD/schema |
| profile-fields.test.mjs | unit | — | Валидация profile-полей |
| registration.test.mjs | unit | Почта, auth API | Логика flow регистрации |
| registration-activation.test.mjs | unit | `next/headers`, API | Активация и сессия после кода |
| registration-cleanup.test.mjs | unit | API | Очистка незавершённой регистрации |
| registration-code-ui.test.mjs ⚠ | component | React hooks/harness, CAPTCHA, auth API, роутер | Порядок OTP-flow, запрет входа до верификации; реальная доставка письма — нет |
| registration-fields.test.mjs | unit | — | Поля регистрации и кода |
| reorder-import.test.mjs | unit | API | Переупорядочивание импорта, native option values |
| review-collapse.test.mjs | unit | — | UI-складывание списка отзывов |
| review-regressions.test.mjs | unit | API | Регрессии: review-query, модерация, список, телефон, schema |
| security-headers.test.mjs ⚠ | unit | `next.config.ts` (`headers()` без живого сервера) | Полный набор security-заголовков прод-ответов, CSP для скриптов и приёмников GA4, включая региональные адреса, `unsafe-eval` только в dev, HSTS не отдаётся в development, `poweredByHeader: false`; фактически отдаваемый HTML — вне теста (это закрывает `verify-localized-routes.mjs`) |
| seo.test.mjs ⚠ | unit | Данные-фикстуры (audit: без живого HTTP) | Sitemap, robots, canonical, metadata; фактически отдаваемый HTML — нет |
| shipping-method-name.test.mjs | unit | — | Названия служб доставки в языке витрины (sr↔en в обе стороны), кастомные имена сохраняются, пустые значения → дефолт |
| stable-updates.test.mjs | компонент (harness) | API товаров, роутер, локализованный провайдер | Стабильные обновления: удаление из wishlist/корзины без перезагрузки каталога, догрузка только новых товаров, отброс поздних ответов при смене аккаунта/локали |
| store-fetch-cache.test.mjs | unit | Next data-cache (подменный `fetch`) | `revalidate` 60 с для регионов/категорий и 300 с для баннеров, локаль категории в query `?locale=` вместо заголовка (PR #70) |
| store-fetch-timeout.test.mjs | unit | `AbortController`, таймеры | Единый дедлайн `timedSignal` для store-фетчей, `TimeoutError` по истечении, ретрансляция внешнего abort, aborted-вызывающий не начинает запрос (PR #69) |
| store-header.test.mjs | компонент (harness) | Подменены навигация Next и соседние элементы шапки | TB-75. На главной и внутренних маршрутах SR и EN показывается один блок с локализованной подписью, телефоном и тремя ссылками на мессенджеры. |
| tamir-chat.test.mjs | unit + handler | `next/server` BFF, fetch/cookie/SSE подменены | Чат через frontend BFF: гостевой session за reverse proxy с настроенным публичным origin, отказ чужим/`null`/внутренним origin и при подделанных proxy-заголовках, protected guest-cookie и очистка proof после claim, срез bearer и SSE-cursor без токенов в query, лимит тела и пути, дедуп SSE по ID, отправка Enter с сохранением Shift+Enter/IME, ограничения выбора картинки, приватные no-store ответы, локализация статусных сообщений и скрытие «sent» из текста диалога (15 тестов) |
| variant-stock.test.mjs | unit (хук, harness) | `cart-client.getVariantStock` подменён, таймеры | Хук остатков варианта: поздние (stale) ответы отбрасываются, обновление по фокусу окна, при сбое запроса остатки не выдумываются (не подставляется ноль) |
| wishlist.test.mjs | unit + компонент (harness) | Medusa wishlist API | Состояние wishlists: одна загрузка и синхронизация подписчиков, защита от двойного клика, сохранность сердечка при сбое сохранения, гость → существующий login и один сохран после входа |

### Backend Unit (`backend/tests/*.test.cjs`, 24 files)

Среда: `node --test` + ts-node; PostgreSQL не требуется (мок SMTP/Google/`fetch` там, где указано).

| Файл | Слой | Границы (изолировано) | Что доказывает |
|---|---|---|---|
| admin-decimals.test.cjs | unit | — (проверка сборки патчей через esbuild) | Десятичные в админке: валидация, pinned-патчи дашборда |
| auth-secrets.test.cjs | unit | — | Отказ weak/template-секретов; Secure-cookie в production |
| captcha-qa-bypass.test.cjs | unit | Переменные окружения и запрос | Для тестового режима нужны разрешённый хост и корректная метка. На проде режим запрещён |
| catalog-http.test.cjs ⚠ | handler | Фейковые `req/res`, container/graph (audit p.46) | Реальный Medusa-middleware и правила маршрута: скоуп канала, сортировка, счётчики; сетевого HTTP нет |
| catalog.test.cjs | unit | — | Утилиты каталога: фасеты, связи «размер+цвет+цена», поиск с диакритикой |
| customer-cart.test.cjs | unit | `@medusajs/core-flows` подменён (`Module._load`), query/PG scope фейковый | Возврат последней незавершённой аккаунтной корзины без правки количеств; только зарегистрированный сервером аутентифицированный клиент, отказ на инъекцию владельца; claim только незавершённой guest-корзины того же рынка/канала; при аккаунтной корзине гость остаётся отдельным, при сбое хранилища — fail closed; родные чтение/мутация/завершение/transfer отвергают анонимных и чужих владельцев; серверный claim нельзя украсть даже при подмене customer-данных; encoded ID проверяются по владельцу, совпадающий guest email — не приватный claim |
| guest-cart-email.test.cjs | unit | `Modules.CART`/customer — подменный `container` | Очистка email гостевой корзины: отвязка клиента без изменения клиента, compensation (`restore`), повторный вызов без email; зарегистрированный клиент и завершённая корзина не очищаются |
| guard-env.test.cjs | unit | Строки env (реального подключения к БД нет) | Гард изоляции: боевые строки подключения отвергаются, пропускаются только базы `_test`; helper относит файл к БД-категории по маркеру `postgres://` в содержимом |
| homepage-banners.test.cjs | unit + handler | фейковые `req/res` с подменным `query`/scope, upload без FS | Валидация баннеров: обязательные оба языка, картинка и парный CTA, границы настроек; URL-гарды (script/data/protocol-relative/credentials/управляющие символы); immutability перестановки; upload — подпись, заявленный MIME, base64, размер, отказ SVG; права администратора; public handler — только активные опубликованные данные, ETag-перевалидация без утечки черновиков |
| option-autotranslate.test.cjs | handler | Google Translate (заменён `fetch`), req/res | Preview до оплаты, отказ чужим option ID, пакетный перевод |
| order-email.test.cjs | unit (subscriber) | `nodemailer.createTransport` заменён, env SMTP | Письмо-квитанция заказа: номер, варианты, количества и итог со скидками в major единицах; гостям — одна отправка; сбой SMTP — retryable ошибка без секретов |
| password-guard.test.cjs | unit | Тестовые запросы | Условия включения защиты стенда и доступ к маршрутам |
| product-feed.test.cjs | unit | Фикстуры каталога и независимый XML-парсер Python | Идентификаторы вариантов, экранирование, акции, цены и наличие в RSS |
| rozetka-sku.test.cjs | unit | Локальные строки URL | Извлечение артикула из адреса предложения |
| session-redis.test.cjs | unit | События клиента Redis | Однократная запись о сбое и запись о восстановлении соединения |
| product-delivery.test.cjs | handler | фейковые `req/res`, `query`/graph подменён | Доставка на карточке: неизвестная/несовпадающая опция ≠ «бесплатно», pickup и отключённые провайдеры, невалидные/неопубликованные/вне канала товары, отсутствие профиля доставки |
| registration-email.test.cjs ⚠ | unit | `nodemailer.createTransport` заменён (audit p.48) | Требования SMTP-конфига, двуязычное письмо welcome, retry subscriber; реальный SMTP — нет |
| rozetka-admin.test.cjs ⚠ | unit/orchestration | Medusa-workflow, внешний `fetch` (audit p.47) | XML-парсер, валидация импорта, workflow-оркестрация; реально сохранённых товаров — нет |
| staging-contract.test.cjs | unit (статические файлы + `spawnSync`) | БД не трогает; fixture-файлы во временном каталоге | Staging-контракт не разъезжается с продуктом: staging-файлы не адресуют production-хосты; staging-скрипты используют свой env-guard, а не CI; SMTP-контракт совпадает с mailpit-транспортом; проверка почты идёт через продуктовый код-путь; mailpit UI доступен в LAN только за HTTP Basic; сгенерированный ecosystem сохраняет pm2-имена и loopback-биндинг; staging-шаблон секретов проходит продуктовый гейт check-review-config; гейт по-прежнему останавливает релиз со сломанным Turnstile sitekey |
| tamir-chat-http-errors.test.cjs | unit (middleware, фейковые `req/res`) | Реального HTTP-сервера нет | Ошибки тела чата: `413` без логирования и отражения приватных payload; обработчик сохраняет поведение Medusa auth/authz и необработанных ошибок; лимит тела не подменяет error handling чужих маршрутов и коллизий префикса |
| tamir-chat-images.test.cjs | unit | sharp в процессе, сети нет | Картинки чата: декод JPEG/PNG/WebP, снятие метаданных, приватные JPEG с ограничением размера/пикселей; отказ SVG, битым данным, несовпадению MIME, анимации и избыточным размеру/пикселям |
| tamir-chat.test.cjs | unit | — (схема/шифрование/токены в процессе) | Логика чата: гость — имя и независимо валидируемые контакты; сообщение отсекает пустое/управляющие символы/>1500 и без idempotency-ключа; безопасные дефолты и ограниченные локализованные настройки; канонический строковый chat id для admin UI и legacy jsonb; шифрование секретов с разными IV и безопасными ошибками; webhook-сравнение и guest-токены криптоустойчивы и не хранятся как bearer; pending/failed перевод оператора никогда не показывает оригинал покупателю; неизвестные ошибки не раскрывают креды и SQL |
| subscriber-tracker.test.cjs | unit (тестовый helper) | таймеры/`setImmediate` | Observer подписчиков ждёт реальную асинхронную работу перед cleanup; падение подписчика фиксируется и пробрасывается |
| wishlist.test.cjs | handler | фейковые `req/res`, `query`/graph подменён | Wishlist API: auth-скоуп по `actor_id`, запрет инъекции `customer_id` в теле, private-заголовки кэша, валидация `product_id`, безопасная (без деталей) ошибка при сбое БД |

### Backend db-integration (`backend/tests/*.integration.cjs`, 13 files)

Все требуют отдельную PostgreSQL (`TEST_REVIEWS_DB_URL`). Имя `integration` = реальный SQL, а не реальный HTTP.

| Файл | Слой | Границы (изолировано) | Что доказывает |
|---|---|---|---|
| catalog-popularity.integration.cjs ⚠ | db-integration | HTTP не поднят; утверждения редкие | Счёт завершённых продаж, изоляция скоупов |
| category-localization.integration.cjs | db-integration | HTTP | Бэкфилл нативных переводов, уникальность адресов |
| decimal-attributes.integration.cjs | db-integration | HTTP | Идемпотентность миграции decimal-атрибутов |
| deleted-customer-registration.integration.cjs | db-integration | HTTP, emailpass-callback | Повторная регистрация удалённого клиента, конкурентный cleanup |
| homepage-banners.integration.cjs | db-integration | HTTP | SQL-черновики баннеров, атомарная публикация (в т.ч. конкурентная), публикация одного баннера и settings/order не публикуют чужие черновики, деактивация, delete/rollback и возврат удалённого опубликованного баннера |
| login-rate-limit.integration.cjs ⚠ | db-integration + middleware | Фейковые HTTP req/res/logger (audit p.50) | Троттлинг login по email+IP, XFF за nginx; живого Nginx/HTTP — нет |
| password-reset.integration.cjs | db-integration | Отправка письма симулирована | Коды сброса: срок, lockout, повторный запрос, конкурентные подтверждения |
| product-feed.integration.cjs | db-integration | PostgreSQL, внешние проверки подменены | Создание и восстановление версий, очередь, пауза, конкурентная запись, журнал и выдача последнего успешного XML |
| product-urls.integration.cjs | db-integration | HTTP | Уникальные EN-URL при импорте, алиасы, redirect-маршрут |
| registration-code.integration.cjs ⚠ | db-integration | Обратный вызов письма симулирован (audit p.49) | OTP: хеш при хранении, срок, 5 попыток, конкурентные confirm |
| reviews.integration.cjs | db-integration + handler | Turnstile через подменный `global.fetch` (audit p.51) | Полный отзывный lifecycle на реальной схеме; живого Turnstile — нет |
| tamir-chat.integration.cjs | db-integration | Telegram/Google transport подменён; отдельная `*_test` БД с guard | 15 SQL-сценариев чата: персист и revision-конфликты, шифрование секретов; guest restore, явный claim, logout и смена профиля; конкурентная идемпотентность, очередь и изоляция topics; translation failure с сохранением оригинала и retry; Telegram retry без дублей на сайте; webhook auth, дубликат update и locale ответа; numeric chat id jsonb; системные шаблоны без translation/notify-циклов; retention-каскад; роли, availability и rate limit; проверка прав группы; SSE-reconnect с реплеем >100 сообщений; атомарная пара картинка+сообщение и реплей один раз; идентичность system-шаблонов при смене локали; retry сохранённых байтов картинки и атомарные лимиты |
| wishlist.integration.cjs | db-integration | HTTP | SQL: параллельные сохранения идемпотентны (без дублей), аккаунты изолированы, повторные delete корректны; physical delete товара/клиента каскадом чистит записи, soft delete остаётся удаляемым |

### Backend http-integration and Scenarios

| Файл | Слой | Границы | Что доказывает |
|---|---|---|---|
| backend/integration-tests/http/health.spec.ts | http-integration (Jest, `medusaIntegrationTestRunner`) | Только `/health` (audit p.52) | Medusa-приложение поднимается и отвечает по HTTP; магазин/БД/почта — нет. Входит в HTTP-набор Verify |
| backend/integration-tests/http/catalog.spec.ts | http-integration (Jest, `medusaIntegrationTestRunner`, изолированная тестовая БД + гард) | Реальный in-app HTTP с `x-publishable-api-key`; моки/фейковые req/res отсутствуют; внешние сервисы не задействованы | `GET /store/catalog/products` на созданной схеме: опубликованные товары sales channel с ценой/налогом региона (со статусом 200); фильтр по размеру/цене, сортировка, `limit`; контракт `sort_options`; 7 негативов 400: 6 случаев `INVALID_CATALOG_QUERY` (`region_id`/`limit`×2/`sort`/`min_price > max_price`/`fields`) плюс отсутствующий в ценовом контексте регион |
| backend/integration-tests/http/auth-negative.spec.ts | http-integration (Jest, `medusaIntegrationTestRunner`) | Реальный in-app HTTP без сессии администратора | Граница аутентификации на реальном HTTP: списки товаров и заказов в admin отклоняются без сессии |
| backend/integration-tests/http/customer-cart.spec.ts | http-integration (Jest, `medusaIntegrationTestRunner`) | Реальный in-app HTTP, сессия покупателя через auth-маршруты, изолированная тестовая БД + гард | Аккаунтная корзина на реальном HTTP: возврат аккаунтных корзин и сохранение устаревших позиций, изоляция владельцев, guest checkout не ломается |
| backend/integration-tests/http/guest-cart-email.spec.ts | http-integration (Jest, `medusaIntegrationTestRunner`) | Реальный in-app HTTP, гостевая корзина | Очистка ранее введённого guest email и связи с клиентом: не восстанавливается при следующем обновлении |
| backend/integration-tests/http/homepage-banners.spec.ts | http-integration (Jest, `medusaIntegrationTestRunner`) | Реальный in-app HTTP admin-маршрутов, изолированная БД | Баннеры по HTTP: требуется admin-разрешение, черновики изолированы, публикация только явной revision |
| backend/integration-tests/http/order-email.spec.ts | http-integration (Jest, `medusaIntegrationTestRunner`) | Реальный in-app HTTP, SMTP не задействован (проекции) | Проекция письма-квитанции совпадает с родными HTTP-данными заказа: количества и итог по нескольким позициям |
| backend/integration-tests/http/customer-staff-link.spec.ts | http-integration | Medusa и тестовая БД | Привязка покупателя к сотруднику, назначение прав, отзыв и история |
| backend/integration-tests/http/order-telegram.spec.ts | http-integration | Telegram подменён | Однократная обработка заказа с витрины, исключение ручного заказа и повтор после отказа |
| backend/integration-tests/http/product-feed.spec.ts | http-integration | Medusa и тестовая БД, внешние проверки подменены | Шесть вариантов и цены корзины Сербии, исключение черновика и другого канала |
| backend/integration-tests/http/product-delivery.spec.ts | http-integration (Jest, `medusaIntegrationTestRunner`) | Реальный in-app HTTP с настроенными ценами/правилами | Доставка на карточке по HTTP: отражает изменение настроенной цены, цены региона, правила магазина и видимость товара |
| backend/integration-tests/http/tamir-chat.spec.ts | http-integration (Jest, `medusaIntegrationTestRunner`) | Реальный in-app HTTP чата; Telegram/Google подменены | Чат по HTTP: аккаунты и claimed гости изолированы, admin-секреты не раскрываются |
| backend/integration-tests/http/wishlist.spec.ts | http-integration (Jest, `medusaIntegrationTestRunner`) | Реальный in-app HTTP wishlist-маршрутов | Wishlist по HTTP: auth, идемпотентность, изоляция аккаунтов, удаление устаревших товаров |
| backend/tests/rozetka-native.ts | scenario (`medusa exec`, база `*_import_test`) | Только эта база | Реальные import-workflow создают товары/варианты/переводы; отказ дубль-handles. В CI не запускался до этого change |
| frontend/test-support/verify-localized-routes.mjs | http-integration (собранный `next start` на 127.0.0.1:3137) + статическая фаза по дереву маршрутов | Реальный production-сбор Next; статическая фаза сервера не требует | Парность `/rs`/`/en` и headers на реальном сервере; до подъёма сервера сверяет симметрию дерева `en/*` ↔ корневых маршрутов (асимметрия падает без сборки/сервера); уже в CI |
| test-support/verify-perimeter-bind.mjs | статический CI-guard (файлы только читаются, процессы не поднимаются) | тексты `backend/scripts/start-server.mjs` и `frontend/package.json` | Прод-старт биндится только на loopback: `-H` + дефолт `127.0.0.1` у Medusa, `next start -H 127.0.0.1` у витрины, хардкод `0.0.0.0` запрещён (контрольный аудит HIGH-1); в CI |

Каталог включает все 13 файлов `backend/integration-tests/http/*.spec.ts`. При активации релиза
`scripts/check-chat-origin.mjs` дополнительно проверяет доступность BFF чата (см. [TAMIR Chat](TAMIR-CHAT.md)).

### Markings and the Hardening Plan

Находки зафиксированы **без удаления тестов** (правило аудита §3): тест остаётся, граница маркируется, пробел закрывается тестом высшего слоя.

| Находка | План усиления |
|---|---|
| `catalog-http.test.cjs`: имя обещает HTTP, слой — фейковые `req/res` | **Закрыто (задача 3.1):** `integration-tests/http/catalog.spec.ts` — 9 тестов реального `GET /api/store/catalog/products` in-app (`medusaIntegrationTestRunner`); старый тест сохранён |
| `login-rate-limit.integration.cjs`: реальный PG, но фейковый HTTP | **Закрыто частично (задача 3.2):** негатив авторизации на реальном HTTP — `auth-negative.spec.ts` (2 теста 401 без сессии); троттлинг остаётся закрыт на своём db-слое |
| `registration-email.test.cjs`: SMTP-мок при имени «email» | Граница задокументирована; живая доставка — вне этого репозитория (внешний E2E с Mailpit в Tamir-QA-Automation), в CI шаг запускает тест как unit с мок-границей |
| `catalog-translations.test.mjs`: абстрактные маркеры вместо строк `messages/` | **Закрыто (задача 5.1):** рендер `CatalogFilters` с реальными en/sr-строками из `src/messages/`; tripwire проверен правками `en.json`/`sr.json` — оба роняют тест |
| `catalog-popularity.integration.cjs`: редкие утверждения | **Закрыто частично (задача 3.1):** HTTP-контракт сортировки (набор `sort_options`, отказ неверного `sort`) закрыт в `catalog.spec.ts`; реальный ранжировочный сценарий по продажам остаётся в `catalog-popularity.integration.cjs` — его слой сохранён |
| `cart-client.test.mjs`, `catalog-ui.test.mjs`, `seo.test.mjs`, `registration-code-ui.test.mjs`: мок-границы ключевых внешних слоёв | Классификация сохранена; реальный браузерный journey вне этого репозитория (Tamir-QA-Automation); в репозитории граница закрыта `verify-localized-routes.mjs` (реальный HTTP) и Jest-smoke |
| Jest-суита и `rozetka-native.ts` не исполнялись в CI | **Закрыто (задачи 2.4/2.5):** шаги CI `test:integration:http` и `rozetka-native` на базе `_import_test`; подтверждено прогоном #145 с артефактами отчётов |
| `verify-localized-routes.mjs`: асимметрия маршрутов видна только когда сервер поднят | **Закрыто (задача 5.2):** статическая фаза сверяет пары `en/*` ↔ корневых маршрутов до подъёма сервера (падает без сборки), runtime-цикл проверяет статус и `<html lang>` каждой пары |

## Verification on the Site

- `/rs` и `/en` открываются без редиректа в каталог; корень всегда отдаёт `308` на `/rs` и не выбирает
  язык по `Accept-Language` (см. [BROWSER-LANGUAGE.md](BROWSER-LANGUAGE.md)).
- Логотип, категории и переключатель языка ведут на нужные адреса, старые ссылки сохраняют параметры.
- SR корзина/кабинет имеют локализованные URL; английские остаются EN. Неприватные страницы индексируемы по правилам SEO, private — noindex.
- Импорт: сначала preview/черновик, проверка native переводов, RSD, склада, профиля доставки и копирования фото.
- Нет отзывов: пустые звёзды, без нулевого счётчика. Остаток 1: количество не редактируется, покупка доступна.
- Для изменений checkout/auth отдельно проверяйте профиль, CAPTCHA/email и доставку. Автотест с fixture не доказывает реальную доставку письма или оплату.

Создание реальных аккаунтов, отправка писем и оформление заказов не являются побочным действием обычного smoke test: используйте согласованные тестовые данные и среду. Датированные исторические проверки интерфейса находятся в RESPONSIVE-V2/FRONTEND-REDESIGN и не означают повторную проверку на каждой версии.

### Общая шапка и товарный фид

Из `frontend/` запустите обе локальные проверки одной командой

```bash
node --import ./test-support/register.mjs --test tests/store-header.test.mjs tests/product-feed.test.mjs
```

- [Общая шапка TB-75](SUPPORT-CONTACTS.md). Компонентный тест проверяет тексты и ссылки.
  [E2E-40](https://github.com/Ascaronus/Tamir-QA-Automation/blob/main/tests/e2e/test_header_contacts.py)
  проверяет страницы, загрузку значков и координаты до и после входа в Chromium.
- [Товарный фид](PRODUCT-FEEDS.md#проверки). Локальные тесты охватывают источник данных,
  публикацию и обработку ошибок. [Набор QA для стенда](https://github.com/Ascaronus/Tamir-QA-Automation/pull/59)
  сопоставляет XML с карточкой и корзиной. Команды управления в E2E-43 перехватываются браузером,
  поэтому результат этого сценария не подтверждает реальную смену версии в PostgreSQL.

## Header authentication / login modal

`frontend/tests/header-authentication.test.mjs` — unit/component/lifecycle проверки:
реальные SR/EN-строки; отдельная навигация регистрации и восстановления пароля;
успех/ошибка/повторная отправка входа; сохранение страницы; имя и fallback; меню
профиля/заказов; восстановление сессии; выход; вызовы native dialog, focus и scroll lock.
Auth API и DOM мокируются на границе. Эти проверки не являются браузерным E2E и
не доказывают фактический focus trap или поведение экранной клавиатуры.
`verify-localized-routes.mjs` дополнительно проверяет SSR-кнопку входа в обеих локалях.

Во внешнем Tamir-QA-Automation на изолированном окружении проверить Tab/Shift+Tab,
вход существующего тестового покупателя, reload сессии, выход, корзину до/после входа,
переходы регистрации/восстановления и мобильную клавиатуру. На production аккаунты
для этих проверок не создавать. Logout сохраняет действующее правило очистки локальной
привязки корзины после успешного снятия cookie; при ошибке выхода состояние не очищается.

### Custom product URL schema in HTTP catalog tests

The catalog suite installs the shared `productUrlSchema` in its nested `beforeEach`,
after the Medusa runner resets the database and before product workflows emit events.
Medusa migrations alone do not create `tamir_product_url`. Production deployment
already runs `src/scripts/setup-reviews.ts` (which installs the same schema) before
activating the release. A catalog integration case exercises `syncProductUrl` and
checks the persisted current alias and product metadata. Existing HTTP assertions
and hook timeouts remain intact. This fixes the missing-table error; it does not
by itself establish the cause of intermittent runner cleanup timeouts.

### Await event subscribers before catalog cleanup

Medusa 2.13.6's local event bus emits via EventEmitter without awaiting async
listeners. Its integration runner waits for workflow executions, then truncates
tables; workflow completion does not imply subscriber completion. The catalog
suite observes the **real** product-localized-url handler via a Jest module wrapper,
waits after product fixture creation and in nested afterEach (before runner cleanup),
and asserts that at least four fixture handlers completed. Subscriber failures are
re-thrown to Jest even if the event bus catches and logs them. No handler is skipped
or replaced with a no-op. The observer has a 10-second diagnostic deadline; the
existing 120-second Jest timeout is unchanged.

This prevents test cleanup from overlapping URL transactions. In particular, those
transactions lock product rows and query translations through another connection;
a concurrent multi-table TRUNCATE can leave application-level waits across those
connections. CI logs prove hook timeouts but do not include a live lock snapshot,
so this specific lock cycle remains a diagnosis from code, not a captured DB trace.

`backend/tests/subscriber-tracker.test.cjs` checks delayed completion, failures,
nested events, deadlines and the installed real local event bus without a database.
Run it with `node --test tests/subscriber-tracker.test.cjs` from backend. Full catalog
HTTP validation still requires isolated PostgreSQL and Redis.

### Wishlist

Контракт и границы проверок: [WISHLIST.md](WISHLIST.md). `wishlist.test.cjs` — handler,
`wishlist.integration.cjs` — PostgreSQL с guard, `http/wishlist.spec.ts` — Medusa HTTP.
Фронтенд: `wishlist.test.mjs` и обе локализованные страницы в `verify-localized-routes.mjs`.

### Cart Preview in the Header

`frontend/tests/cart-preview.test.mjs` — unit/component на существующем harness: таймеры hover/focus,
Escape, touch, границы viewport, SR/EN, ссылки вариантов, серверные суммы, empty/loading/error.
`localized-cart.test.mjs` дополнен проверкой состояния ошибки и явного retry.
Контракт и границы проверок: [CART-PREVIEW.md](CART-PREVIEW.md).

### Banner Carousel

Контракты и синхронизация renderer: [HOMEPAGE-BANNERS.md](HOMEPAGE-BANNERS.md).
`banner-carousel.test.mjs` и `banner-admin.test.mjs` — component/unit; `homepage-banners.test.cjs` — unit/handler;
`homepage-banners.integration.cjs` — PostgreSQL; `integration-tests/http/homepage-banners.spec.ts` — Medusa HTTP.

`banner-admin.test.mjs` дополнительно проверяет создание из пустого списка, сохранение SR/EN-правок
после закрытия редактора, отключение автопрокрутки без потери интервала, порядок строк,
подтверждения меню, блокировку повторных запросов, ошибку публикации и повтор с актуальной revision,
а также статус, не зависящий от одного лишь updatedAt. Native Medusa UI заменён на границе harness:
эти тесты не подтверждают работу Radix-порталов, фокуса и визуальный результат. Внешний QA должен
проверить светлую/тёмную тему, клавиатуру, вкладки SR/EN, загрузку файла, вложенный preview,
возврат фокуса, подтверждения и узкий экран в браузере.

### Checkout and Order Confirmation

`frontend/tests/checkout-fields.test.mjs`: component-harness проверяет включённое
по умолчанию согласие, снятие галочки, блокировку отправки и повторное включение.
Прежние проверки валидации сохранены с явно снятым согласием.
`backend/tests/order-email.test.cjs`: unit/handler, SMTP и БД заменены заглушками;
проверяет номер и состав, суммы Medusa v2, двуязычный текст, гостя, повтор события,
ошибку/отказ SMTP и повторную попытку, сохранение metadata, no_notification.
Не доказывает реальную доставку почты или SQL-блокировку. Проверка доставки через
Mailpit и браузерный journey остаются в Tamir-QA-Automation.

Локальная проверка этой правки (2026-10-29): Node 20.20.2 и 24.22.1 — 226
frontend и 68 backend no-db тестов; TypeScript frontend/backend и ESLint прошли.
Сборка Medusa backend/admin прошла. Next production build прошёл с `--webpack`:
локальный Turbopack отвергает симлинк node_modules за пределы worktree; конфигурация
сборки в репозитории не менялась. SQL/HTTP-интеграции и реальный SMTP не запускались;
конкурентность блокировки и доставка в почтовый ящик требуют отдельной проверки.

### Guest Email and Removal from the Cart

`checkout-fields.test.mjs` проверяет гостя без email, обязательный телефон, ошибку
непустого email, обязательность email аккаунта и payload клиента (email опущен, явный флаг
очистки). `cart-remove.test.mjs` проверяет SR/EN подпись, декоративную SVG-иконку
и удаление нужной позиции. `guest-cart-email.test.cjs` проверяет helper с
заменёнными сервисами: очистку гостя, запрет аккаунта/завершённой корзины, откат.
`integration-tests/http/guest-cart-email.spec.ts` — реальный in-app HTTP/БД: email
и customer_id очищаются и не восстанавливаются при следующем обновлении.

Проверка 2026-10-30: Node 20.20.2/24.22.1 — frontend 231/231, backend no-db
71/71; TypeScript обеих частей и ESLint прошли, Medusa backend/admin и Next
(`--webpack`, из-за внешнего симлинка node_modules в worktree) собраны.
Новый HTTP/БД-тест локально не запускался: PostgreSQL/Redis здесь недоступны;
он входит в существующий Jest discovery CI. Живой заказ и SMTP не использовались.

### Shipping-Method Localization

`shipping-method-name.test.mjs` проверяет реальные SR/EN-переводы общих названий,
двустороннее распознавание, пробелы/регистр, неизвестные названия и пустое имя.
`checkout-fields.test.mjs` проверяет отображение списка, смену выбранного метода,
итоговую подпись и сохранение ID/цен. Включена фактическая строка production
` Shipping`, полученная read-only из публичного API доставки. API в component-
тесте подменён; заказ на production не создаётся.
`product-delivery.test.mjs` проверяет те же переводы при разных тарифах в карточке.

Переводы общих названий находятся в `shippingMethods` словарей SR/EN. Новое
произвольное название услуги сохраняется из Medusa; для него потребуется явный
перевод в словаре и сопоставление в `shipping-method-name.ts`. Автоматический
перевод названий перевозчиков не применяется.

Проверка 2026-10-30: 252/252 frontend-тестов на Node 20.20.2 и 24.22.1,
TypeScript, ESLint и Next production build (`--webpack`) прошли. Дополненные
проверки фактического имени ` Shipping` также прошли отдельным прогоном.

### Delivery on the Product Page from Medusa Settings

`backend/tests/product-delivery.test.cjs` — handler: контексты страны/региона,
канала и профиля; 0/платная цена; отсутствие цены; calculated; исключение
самовывоза/отключённого провайдера; безопасные ошибки. Сервисы подменены.
`frontend/tests/product-delivery.test.mjs` — unit/component с настоящими SR/EN:
Besplatno/Free, формат суммы, разные методы, fallback и запрос без кэша.
`product-schema.test.mjs` сохраняет прежние проверки и проверяет динамическую
бесплатную доставку и отсутствие неизвестного тарифа в JSON-LD.
`backend/integration-tests/http/product-delivery.spec.ts` — настоящий HTTP/БД,
изменение региональной цены 0 → 450, правила метода, публикация товара.
Контракт и ограничения: [PRODUCT-DELIVERY.md](PRODUCT-DELIVERY.md).

Проверка 2026-10-30: 237/237 frontend и 76/76 backend no-db на Node
20.20.2/24.22.1; TypeScript frontend/backend, ESLint, Next (`--webpack`),
Medusa backend/admin и HTTP-проверка локализованных маршрутов прошли.
Для сборки Medusa использованы одноразовые локальные секреты, как в CI.
Новый HTTP/БД-тест входит в существующий Jest discovery, но локально не
запускался из-за отсутствия PostgreSQL/Redis. Боевые данные не изменялись.


### Language Switch without Jumping to the Anchor

`locale-scroll.test.mjs` — unit с подменёнными browser API: сохранение позиции,
отсутствие hash при клиентской навигации Next.js с scroll:false, возврат hash через history без перехода,
однократное восстановление после загрузки, cleanup/remount, протухшая запись,
чужой путь и заблокированный sessionStorage. Component-проверки SR/EN подтверждают,
что повторный выбор активного языка и неуспешный POST не запускают навигацию.
Существующий тест переведённого товара/варианта в `english-routing.test.mjs`
сохранён и проверяет передачу полного адреса механизму сохранения позиции.
Реальную геометрию страницы эти тесты не проверяют; браузерный journey остаётся
в Tamir-QA-Automation.

Проверка 2026-10-30: 239/239 frontend-тестов на Node 20.20.2 и 24.22.1,
TypeScript, ESLint, Next production build (`--webpack`) и HTTP-проверка
локализованных маршрутов прошли. Реальный браузерный сценарий не запускался.

Исправление CI PR #54 (2026-10-30): HTTP-fixture передавала связь склада с
каналом в обратном порядке. Medusa Link различает направление связей; для
`SalesChannelLocation` порядок — `sales_channel` → `stock_location`.
Оба CI-прогона падали на подготовке fixture, до первого запроса доставки
(1 failed / 16 passed). Порядок всех пяти связей сверён с установленными
определениями Medusa. После исправления TypeScript и 76 no-db тестов прошли.
Локальный HTTP/БД-прогон остаётся невыполненным: окружение не разрешает
сменить пользователя для запуска PostgreSQL. Требуется подтверждение в CI.

### Unified Wishlist Typography in the Header

На рабочем сайте проверены computed styles корзины, входа и языков:
Manrope, 18px / 26px, вес 500 (активный язык — 600), высота кнопок 44px.
Избранное наследует общий `.header-action` вместо собственного 14px / 19px / 400.
Счётчик наследует шрифт кнопки и использует tabular-nums; сохраняются nowrap,
запрет сжатия счётчика и существующий компактный режим до 1200px.

Проверка 2026-10-30: 246/246 frontend-тестов на Node 24.22.1, TypeScript,
ESLint и production build Next (`--webpack`) прошли. Изменение только CSS;
тесты не изменены. Визуальная проверка исправленной версии с трёхзначным
счётчиком не выполнена: браузер запретил тестовое превью по протоколу data:.
Текущая шапка production проверена в браузере без авторизации.


### Stable Storefront Updates

`stable-updates.test.mjs` — component/hook harness: удаление избранного без повторной
выборки оставшихся товаров, дозагрузка только нового элемента страницы, сохранение
карточек при ошибке, retry, изоляция аккаунтов/локалей и отмена устаревших ответов.
Для корзины проверяются сохранение переводов при удалении, пакетная загрузка новых
товаров, фоновое обновление при входе без потери isReady и очистка при reset, в том
числе при запоздалом ответе. LocaleProvider проверяется с неизменными root props:
SR → EN → SR обновляет словарь, HTML lang и SDK.

`checkout-fields.test.mjs` дополнен SR/EN-сценариями отложенного ответа доставки:
форма и выбор сохраняются, ошибка не меняет подтверждённый метод, повторный выбор
не делает запрос и не завершает заказ. Проверена первичная загрузка оплаты без
ложной ошибки. `cart-client.test.mjs` проверяет уведомление постоянного провайдера
после завершения заказа. `locale-scroll.test.mjs` сохраняет прежние проверки scroll,
hash, cleanup и запрещённого storage, теперь с клиентской навигацией; попытка
перезагрузить документ через assign в тесте считается ошибкой.

Это проверки поведения компонентов с подменённой сетью, а не браузерный E2E.
Реальные DOM-переходы и нагрузка CPU на VPS требуют отдельного замера.

Проверка 2026-10-31: 262/262 frontend-тестов на Node 20.20.2 и 24.22.1,
TypeScript, ESLint, production build Next (`--webpack`) и HTTP-проверка
локализованных маршрутов прошли. Браузерный E2E новых переходов не выполнялся;
перед выкладкой проверить SR/EN, Back/Forward, прокрутку, избранное, доставку,
очистку корзины после заказа и выхода на тестовом окружении.


### TAMIR Chat (November 7, 2026)

[Контракт, результаты и ограничения](TAMIR-CHAT.md).
`tamir-chat.test.cjs` — unit; `tamir-chat.integration.cjs` — SQL с test DB guard;
`http/tamir-chat.spec.ts` — Medusa in-app HTTP; `tamir-chat.test.mjs` — unit/handler с SR/EN.
Существующий discovery включает их без изменений CI.

Node 20.20.2/24.22.1: 308 frontend и 91 backend no-db прошли; 14 SQL-сценариев чата
на PGlite. Telegram/Google transport подменён, реальная доставка не заявляется.
TypeScript, ESLint, Next webpack и Medusa backend/admin builds прошли.
Native PostgreSQL 16 multiworker и HTTP-тест локально не запускались: нужны PostgreSQL/Redis.

Chromium с настоящими компонентами и изолированными API/auth boundaries: виджет SR/EN,
390/1440, восстановление/SSE/XSS/product context, authenticated entry/logout, native admin
settings/operator/dialog/provider errors прошли. Проверка не подтверждает живые интеграции.

Дополнение 16.11.2026 (TB-11): с 7 ноября добавлены `backend/tests/tamir-chat-http-errors.test.cjs`,
`backend/tests/tamir-chat-images.test.cjs`, `scripts/check-chat-origin.mjs` (проверяется при активации
релиза) и `test-support/production-chat.test.mjs` (CI); backend unit чата теперь 8, SQL-сценариев 15,
frontend-тестов BFF/виджета 15. Актуальный состав — в каталоге выше; фактическое состояние
production/staging и прогон чат-тестов на staging — в `TAMIR-CHAT-AUDIT-2026-11.md`.

## Доступ покупателя к Medusa Admin (TB-22)

В backend запустите `npm run test:integration:http -- customer-staff-link` с изолированной тестовой PostgreSQL по правилам этого репозитория. Проверяются ограничения назначенного администратора, журнал разрешённых и отклонённых действий, переход с витрины без повторного пароля, выбор правильной учётной записи, одноразовость и срок кода, обычный вход по паролю, доступ по cookie и bearer, отзыв, повторное назначение и сохранение магазина. Браузерный E2E-38 в [QA-репозитории](https://github.com/Ascaronus/Tamir-QA-Automation/blob/main/tests/e2e/test_admin.py) проводит назначение и отзыв через карточку клиента, входит по ссылке и удаляет временного покупателя при завершении. [Настройка и поведение](CUSTOMER-ADMIN-ACCESS.md).

HTTP-сценарий TB-22 проверяет регистрацию посещения от имени назначенного сотрудника, выборку действий до пагинации и сохранение фоновых ответов в техническом журнале. E2E-38 и E2E-39 в Tamir-QA-Automation проверяют плашки в Customers при переходе из Orders без перезагрузки документа. E2E-38 дополнительно проверяет карточку клиента в истории и отказ по приглашениям в техническом журнале.

### TB-37. Темы заказов в Telegram

В backend выполните `npm run test:integration:http -- order-telegram` с изолированной PostgreSQL. Сценарий оформляет заказ через Store API с оплатой при получении и проверяет сообщение, два контакта вместе и по отдельности, фильтр источника, повтор события и сбои доставки. Тест также меняет группу чата с клиентами, проверяет остановку ожидающих отправок и доставку следующего заказа в новую группу. Telegram заменён тестовым транспортом. QA оформляет заказы гостя и зарегистрированного покупателя через витрину и ждёт подтверждения отправки в Medusa через `GET /admin/orders/:id/telegram-delivery`. Ответ содержит состояние доставки, ID и номер заказа. Данные бота и группы задаются только на стенде.

Тест отправляет один `POST /store/carts/:id/complete` на корзину. Для двух корзин (с отметкой витрины и без неё) тест запускает реальное оформление в Medusa и имитирует задержку подтверждения. При ответе HTTP 409 с `type=conflict` и `code=invalid_state_error` тест проверяет состояние `complete-cart` для этой корзины в PostgreSQL до 40 раз с интервалом 500 мс. Повторный POST мог бы конкурировать за блокировку корзины.

После перехода в `done` тест получает заказ через `GET /store/orders/:id`. Он проверяет, что у корзины есть `completed_at` и ровно одна активная связь с полученным заказом. Состояния `failed` и `reverted`, другие HTTP-ошибки (включая 500) и исчерпание попыток чтения приводят к падению теста.


## Interpret a green run

При исправлении сохранения корзины найдите в журнале имя нужного теста, выполненную команду и число пропусков. Проверьте совпадение SHA. Зелёный итог без запуска целевого сценария оставляет риск открытым.

| Свидетельство | Какое решение можно принять |
| --- | --- |
| Прошла проверка компонента | Перейти к чтению корзины после перезагрузки |
| HTTP-тест прочитал сохранённую запись | Проверить, что витрина показывает её правильному владельцу |
| На стенде пройдены вход, обновление и выход | Сверить гостевую корзину и отсутствие данных предыдущего аккаунта |
| Стенд недоступен | Записать блокировку и непроверенный риск в [результат прогона](QA-PLAYBOOK.md#evidence-and-release-decision) |
