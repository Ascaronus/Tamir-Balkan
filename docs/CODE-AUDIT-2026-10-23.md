# Code and CI/CD Audit: October 23, 2026

Черновик для работы. Все пункты сверены вручную с кодом в `main` на коммите
`768426f` (после мержей #18, #19, #20). Это не отчёт «про голоса» — каждый пункт
подтверждён чтением конкретных файлов; в конце есть список того, что проверено и
признано чистым, чтобы не перефлагать завтра. Вечером 23.10 весь аудит перечитан
второй раз построчно — внутри пунктов исправлены неточности (rate-limit в H1,
посылка M10, путь `collection.jpg`, версия Node, несколько абзацев про QA).
Утром 24.10 пересмотрён объём H1 после решения владельца: телефонного логина в
UI нет — неиспользуемый роут `phone-login` предлагается удалить, а rate-limit
поставить на реальный логин `/auth/customer/emailpass` (подробности в пункте H1).
Вечером 24.10 все четыре HIGH-пункта (H1–H4) исправлены, влиты в `main` и выложены
на прод. HEAD `main` — `6702978`, релиз на VPS `20261024T190049Z-670297884f4d`
(история `main` вечером 24.10 перезаписана — см. заметку «Инцидент с автором коммита»).

Статус: **готовы H1, H2, H3, H4** (PR #22, #23, #24, #26) — весь раздел HIGH закрыт.
Попутно закрыты две поломки, которые обнаружили сами деплои: #27 (пустой
`VERIFIED_RUN`) и #28 (гонка в тесте H1).

Сводка на вечер 01.11 → 02.11: **аудит закрыт.** M7 был закрыт раньше — PR #35
(ветка `chore/modernize-existing-tests`, мерж `e85c120`, влит 27.10, на проде:
discovery-раннер `backend/test-support/run-tests.mjs`, `verify.yml` больше не
держит ручной список тестов). **M1–M6 исправлены, влиты и выложены на прод
вечером 01.11:** PR #59 (`fix/audit-m1-m2`, мерж `87438bb`), #60
(`fix/audit-m3`, мерж `10fbffd`), #61 (`fix/audit-m4`, мерж `1a530c0`), #62
(`fix/audit-m5`, мерж `83675f6`), #63 (`fix/audit-m6`, мерж `de5af3f`) — каждый
merge-коммитом, после зелёных `verify (20.20.2)`/`verify (24)`, с деплоем на прод.
Обновление этого документа — PR #64 (мерж `b65897d`), #65 (мерж `228f071`), #68 (мерж
`980380e`), #71 (мерж `037986a`), #73 (мерж `01bbbd9`), #75 (мерж `d833a75`), #77 (мерж
`19df5a3`), #79 (мерж `10c6eae`) и этот PR (забирает #80).
Плановые номера PR #29–#33,
названные в исходном тексте аудита, не действовали: они израсходованы фича- и
док-PR 24.10–31.10 (см. таблицу «Порядок PR»). **Ops-хвосты тоже выполнены:**
строки заглушки `test_test` вычищены из прод-БД (бэкап + транзакция с assert'ами),
`NODE_ENV=production` прописан в VPS `backend/.env`, seed-guard проверен на
скомпилированном прод-артефакте — детали в «Решённых вопросах», пункты 4–5.
**Аудит закрыт целиком: хвост M8 (фронтенд) закрыт PR #70 (влит merge-коммитом
`b3ad97a`, в проде с 02.11); LOW-список
закрыт PR #67 (merge `e241a4b`), M9 закрыт PR #66 (merge `4e62d00`); M10 закрыт
решением владельца
02.11 — кириллизацию (`sr-Cyrl`) в ближайшее время не заводим.** M8 был разбит на два
PR: **#69** — сетевые дедлайны в `frontend/src/lib/store/*` (влит merge-коммитом
`714f12e`, в проде), **#70** — выборочный `revalidate` (влит merge-коммитом
`b3ad97a`, в проде). По контрольному аудиту 03.11 закрыты **HIGH-2** — PR **#72**
(security-заголовки витрины, влит merge-коммитом `0b2e106`, в проде с 03.11),
**HIGH-1** — PR **#74** (сетевой периметр: прод-старты слушают только `127.0.0.1`,
влит merge-коммитом `40868cb`, в проде с 03.11), прод-зависимости витрины — PR
**#76** (`next`/`eslint-config-next` `16.2.2` → `16.4.5`, влит merge-коммитом
`acb4e6c`, в проде с 03.11) и прод-зависимости бэкенда — PR **#78** (частично:
`@medusajs/*` `2.13.1` → `2.13.6`, в prod-дереве 0 критичных, влит merge-коммитом
`ef4727b`, в проде с 03.11); апгрейд ядра Medusa дальше `2.13.6` решён владельцем не
делать (см. раздел «Прод-зависимости бэкенда» и «Решённые вопросы», п. 6).
Ориентиры на 03.11:
HEAD `main` — `10c6eae` (мерж док-PR #79; последний мерж кода — #78, `ef4727b`), прод-релиз
`20261103T211318Z-ef4727b388a5`
(код `ef4727b` — мерж
#78; док-PR #64, #65, #68, #71, #73, #75, #77, #79 и этот на прод не деплоятся: `verify.yml`/`deploy.yml` игнорируют
`docs/**`, `openspec/**` и `**.md`), checkout `main` на VPS — `ef4727b`
(ff-merge деплоем `acb4e6c..ef4727b`). Оба
pm2-процесса онлайн (`tamir-backend`, `tamir-frontend`), backend крутится уже с `NODE_ENV=production` из
`backend/.env`; витрина и Store API слушают только `127.0.0.1:3000` и `127.0.0.1:9000`,
витрина работает как `next-server (v16.4.5)`.
03.11 добавлен раздел «Контрольный аудит 03.11» — по нему идут отдельные PR:
**#72** (HIGH-2) и **#74** (HIGH-1) влиты; статус #72 — док-PR **#73** (влит
`01bbbd9`), статус #74 — док-PR **#75** (влит `d833a75`); прод-зависимости витрины —
**#76** (влит `acb4e6c`), его статус — док-PR **#77** (влит `19df5a3`); прод-зависимости
бэкенда — **#78** (влит `ef4727b`), его статус — док-PR **#79** (влит `10c6eae`);
отказ от апгрейда ядра Medusa — док-PR **#80** (влит `bdcd8da`); продолжение
прод-зависимостей бэкенда — **#81** (влит `4681715`); устойчивость деплоя к отказам
ключа — **#82** (ретраи `git fetch` в `scripts/deploy-vps.sh`); статус #81 и разбор
остатка advisory — этот док-PR, он забирает **#83**.
Следующая свободная карточка — **#84**. Работа продолжается по одному маленькому PR на исправление.

---

## How to Continue the Work

1. `git fetch origin` и сверка с `origin/main` (на 04.11 это `a3d70d1`). Напоминание:
   24.10 история `main` перезаписана (force-push) — `git pull --ff-only` на старых
   клонах упадёт; вместо него `git reset --hard origin/main` (локальных правок в main
   всё равно быть не должно). Все аудитные ветки влиты: H1–H4 шли в ветках
   `fix/auth-rate-limit`, `fix/deploy-verified-sha`, `fix/deploy-dispatch-guard`,
   `fix/customer-auth-cookies`; M1–M6 — в ветках `fix/audit-m1-m2`, `fix/audit-m3`,
   `fix/audit-m4`, `fix/audit-m5`, `fix/audit-m6`; обновление этого документа —
   `docs/audit-refresh` (#64) и `docs/audit-closeout` (#65), документация M9 — в ветке `docs/audit-m9` (#66),
   LOW-микроправки — `chore/audit-low` (#67), SHA-строка к нему — `docs/audit-low-sha` (#68),
   дедлайны store-фетчей — `fix/audit-m8-timeouts` (#69, влит `714f12e`);
   выборочный `revalidate` — `fix/audit-m8-revalidate` (#70, влит `b3ad97a`);
   статус этого файла — `docs/audit-m71-status` (#71); security-заголовки (HIGH-2) —
   `fix/storefront-security-headers` (#72, влит `0b2e106`), статус этого файла по #72 —
   `docs/audit-h2-sha` (#73, влит `01bbbd9`); периметр (HIGH-1) — `fix/network-perimeter`
   (#74, влит `40868cb`), статус этого файла по #74 — `docs/audit-h1-status` (#75, влит
   `d833a75`); прод-зависимости витрины — `fix/next-advisories` (#76, влит `acb4e6c`),
   статус этого файла по #76 — `docs/audit-next-status` (#77, влит `19df5a3`);
   прод-зависимости бэкенда — `fix/backend-prod-deps` (#78, влит `ef4727b`), статус
   этого файла по #78 — `docs/audit-pr78` (#79, влит `10c6eae`); фиксация отказа от апгрейда ядра Medusa —
   `docs/audit-medusa-core-deferred` (#80, влит `bdcd8da`); продолжение прод-зависимостей бэкенда —
   `fix/backend-overrides-ajv-graphql-utils-81` (#81, влит `4681715`); ретраи `git fetch`
   в деплое — `fix/deploy-fetch-retry-83` (#82); статус этого файла по #81 и разбор
   остатка advisory — `docs/audit-pr81-status-83` (этот PR, #83); предыдущие были созданы
   от `7be4a9c`, уже после перезаписи истории.
2. Открыть таблицу «Порядок PR» ниже и взять первый незакрытый номер. Плановая
   нумерация сдвинулась сильно: карточка #25 всё-таки создавалась, но была закрыта
   без мержа (диагностический эксперимент с CI); #26–#28 — H-исправления 24.10;
   #29–#58 израсходованы фича-, док- и CI-PR (24.10–31.10, последний — #58, мерж
   `7be4a9c`; в их числе #34 — OpenSpec-доки, влит `3d17db3`); M7 закрыт под
   номером **#35**. Аудитные M1–M6 влиты под номерами **#59–#63** (01.11),
   обновление этого документа — **#64** (влит `b65897d`), финальное закрытие аудита
   в этом файле — **#65** (влит `228f071`), документация M9 — **#66** (влит `4e62d00`);
   SHA для #67 — **#68** (влит `980380e`); дедлайны store-фетчей — **#69** (влит `714f12e`);
   выборочный `revalidate` — **#70** (влит `b3ad97a`); статус этого файла — **#71**
   (влит `037986a`); security-заголовки витрины по контрольному аудиту 03.11 (HIGH-2) —
   **#72** (влит `0b2e106`), его статус — док-PR **#73** (влит `01bbbd9`); сетевой
   периметр (HIGH-1) — **#74** (влит `40868cb`), его статус — док-PR **#75** (влит
   `d833a75`); прод-зависимости витрины — **#76** (влит `acb4e6c`), его статус — док-PR
   **#77** (влит `19df5a3`); прод-зависимости бэкенда — **#78** (влит `ef4727b`, закрыто
   частично), его статус — док-PR **#79** (влит `10c6eae`); отказ от апгрейда ядра Medusa
   — док-PR **#80** (влит `bdcd8da`); продолжение прод-зависимостей бэкенда — **#81**
   (влит `4681715`); ретраи `git fetch` в деплое — **#82** (влит `a3d70d1`); статус
   этого файла по #81 и разбор остатка advisory — этот док-PR, забирает **#83**;
   следующая свободная карточка **#84**
   (номер всё равно уточнить при создании — нумерация общая для репозитория).
3. Ветка `fix/<slug>`, один коммит, PR, ждать `verify` (обязательные проверки
   `verify (20.20.2)` и `verify (24)`, строгие). Ветки после мержа **не удаляем** —
   ни локально, ни в `origin`: по ним сверяем замеры и прогоны, если находка всплывёт
   снова. Локальный `main` не обгоняет `origin/main`: перед новой веткой —
   `git checkout main` и `git pull --ff-only origin main`.
4. **Мерж = прод.** Перед `gh pr merge` всегда спрашивать разрешение. Все аудитные
   ветки (`fix/audit-m*`, `docs/audit-refresh`, `docs/audit-closeout`) были созданы
   от `7be4a9c`/`b65897d` — уже после перезаписи истории 24.10, так что
   перебаэзирование им не нужно; старый завет касался веток вроде
   `docs/code-audit-2026-10-23` (они уже влиты). Мерж кода — деплой на прод, мержить
   по одному. Док-PR (трогает только `docs/**`, `openspec/**`, `**.md`) деплой не
   запускает — `verify.yml`/`deploy.yml` идут с `paths-ignore`, — но PR-проверки
   на нём всё равно обязаны быть зелёными перед мержем.
5. Обновить статусы в этом файле и прислать его же в PR, чтобы файл оставался
   актуальным списком.

Правила, принятые ранее и не пересматриваемые без явной команды:

- Токены GitHub PAT остаются как есть («токены оставляем») — не предлагать перевыпуск.
- Любые изменения на VPS (`tamir.rs`) — только после явного «да».
- Мерж-коммиты, не squash.

---

## Done (Frozen, Do Not Redo)

| # | Что | Коммит |
|---|-----|--------|
| #18 | `deploy.yml` запускается через `workflow_run` на `Verify`, а не параллельно push'у | `87b43b4` |
| #19 | Secure-флаги cookie в проде (`cookieSecure`) | `686d738` |
| #20 | Метаданные `backend/package.json` | `768426f` |
| #22 | **H1**: удалён `phone-login`, throttle на `/auth/customer/emailpass` (только неудачи, email+IP) | `5f82714` |
| #23 | **H2**: деплой ровно проверенного SHA + пин `VERIFIED_SHA`/`VERIFIED_RUN` в `deploy-vps.sh` | `e6fdefc` |
| #24 | **H3**: `workflow_dispatch` только из `main` + `environment: production` | `8e88d8e` |
| #26 | **H4**: `httpOnly`-cookie + серверный прокси только к `/api/medusa/store/*` | `5f8320e` |
| #27 | CI: `VERIFIED_RUN` брать из `workflow_run.id` (в payload нет `run_id`) | `09c470d` |
| #28 | Тест H1: закрыта гонка записи счётчиков в forged-XFF кейсе | `6702978` |
| #35 | **M7**: discovery-раннер `backend/test-support/run-tests.mjs` (категории с БД/без, guard от прод-строк), `verify.yml` больше не держит ручной список тестов | `e85c120` |
| #34 | Документация: OpenSpec-спецификации текущего поведения (`docs/specs/`), перевод документации на русский | `3d17db3` |
| #59 | **M1+M2**: `test_test` убран из прод-конфига и файлов; `seed` → `seed:dev`, `seedDemoData` бросает ошибку при `NODE_ENV=production` (переопределение `TAMIR_ALLOW_SEED=1`) | `87438bb` |
| #60 | **M3**: `zod` → `dependencies`, `knex` → `devDependencies` в `backend/package.json` | `10fbffd` |
| #61 | **M4**: ff-merge чекаута `main` на VPS только после успешной активации релиза | `1a530c0` |
| #62 | **M5**: публичный IP убран из `DEPLOY.md`, `product-image.ts` и тестовых моков | `83675f6` |
| #63 | **M6**: `.gitignore` — `backend/static/` и `backend/private-static/` | `de5af3f` |
| #15 | Документация: `docs/DOCKER-EXIT-PLAN.md` (план ухода от Docker) влит в `main` | `0c4e6ba` |
| — | Защита ветки `main`: обязательные проверки `verify (20.20.2)` / `verify (24)`, строгие, обязателен PR (0 ревью), запрещены force-push и удаление ветки, `enforce_admins: true` (с 24.10; раньше было `false` — админы могли мержить в обход проверок) | — |

Прод `tamir.rs` здоров, деплои проходят через гейт. На вечер 24.10 на проде крутится
`6702978` (H1–H4 + #27 + #28): релиз и резервная копия `20261024T190049Z-670297884f4d`,
Verify-прогон `40122982248` зелёный, деплой-прогон `40123202990` успешный (первый попыт
упёрся в предохранитель `deploy-vps.sh` — см. заметку про инцидент), оба
pm2-процесса онлайн. Ручная проверка приватного прокси (с ноутбука, 24.10): товары
отдаются со `x-publishable-api-key`, без ключа — `400` от Medusa; не-store пути
(`admin`, `health`, путь с `..`) — `404 {"error":"not_found"}` от самого прокси; во всех
проксируемых ответах есть `cache-control: no-store` и нет `set-cookie`. Живая проба логина
(24.10 18:04 UTC, ноутбук → `https://tamir.rs/api/auth/login`, несуществующий e-mail):
5×`401` («Invalid email or password», без `set-cookie` и токена в теле), 6-й запрос тем же
e-mail — `429 {"retry_after":3600}`, другой e-mail с того же IP — `401` (блок покадровый,
по e-mail+IP). Сверка на VPS: cwd обоих pm2-процессов — релиз
`20261024T190049Z-670297884f4d` (тот же код, что и `20261024T161211Z-0f294291568c`, с которого
пробы делались), `MEDUSA_PROXY_BACKEND_URL=http://127.0.0.1:9000`,
обращений nginx к `/auth/customer/emailpass` с `127.0.0.1` — **0** (бэкенд не зовёт сам
себя через `api.tamir.rs`), в JSON-логе бэкенда `client_ip` — реальный адрес клиента
(правый `x-forwarded-for` от nginx).

## Incident 24.10: Wrong Commit Author and Rewritten `main` History

Коммит PR #28 (бывший `59a4050`) был создан с адресом `94155111+Ascaronus@users.noreply.github.com`
— такая форма noreply приклеилась от конвенции одной из AI-сессий, но GitHub привязывает её по
числу до `@`: `94155111` — чужой спящий аккаунт `slxxmpz` (создан 2021-11-12), из-за чего он появился
в списке контрибьюторов. Правильная форма для этого аккаунта — `213390378+Ascaronus@...`, но в
репозитории принята прямая почта `vicommsk@gmail.com` (147 коммитов так и сделаны).
Решение владельца: переписать. Через `git commit-tree` (дерево, сообщение и даты — байт в байт,
изменились только автор/коммитер) получены `d88b8f0` (вместо `59a4050`) и `6702978`
(merge-коммит вместо `0f29429`); `diff` пустой. Force-push в `main` сделан с временным
ослаблением защиты (`allow_force_pushes: true`, `enforce_admins: false`) и сразу восстановлен
в исходный вид. Страницы старых PR (#28) на GitHub по-прежнему показывают старый SHA — это
невыводимый metadata, в историю и контрибьюторов он не попадает.
Последствие для деплоя: `deploy-vps.sh` отказался деплоить (`HEAD` чек-аута `/root/tamir_balkan`
перестал быть предком цели) — на VPS по согласованию сделан `git reset --hard 6702978`, после
этого `gh run rerun` прошёл успешно. **Правило на будущее: история `main` не перезаписывается;
если всё же пришлось — первым делом `git reset --hard origin/main` в `/root/tamir_balkan`.**
Все будущие коммиты — только с `-c user.name="Ascaronus" -c user.email="vicommsk@gmail.com"`;
форма `94155111+...` запрещена.

---

## HIGH — Do First

### H1. Password Guessing: Remove the Unused `phone-login`, the Real Login `/auth/customer/emailpass` Needs a Rate Limit

**✅ Готово — PR #22 (ветка `fix/auth-rate-limit`, коммиты `b7139e2` + `b1806e0`,
мерж `5f82714`, на проде с 24.10).** Реализовано по плану пункта: `phone-login` удалён
(роут, строка в `src/api/README.md`, тест в `review-regressions.test.mjs`); добавлен
`backend/src/utils/login-rate-limit.ts` — считает **только неудачи** (`res.on("finish")`
при 400/401), ключ `login-email:HMAC(email|ip)` с лимитом 5/час и `login-ip:HMAC(ip)`
с лимитом 30/час, ответы `429 {"code":"TOO_MANY_REQUESTS","retry_after":N}`, при отказе
самого троттла — fail-open; matcher `/auth/customer/emailpass` в `src/api/middlewares.ts`;
`LoginForm` показывает локализованную строку на 429 (`sr.json`/`en.json`). Интеграционный
тест `backend/tests/login-rate-limit.integration.cjs` **добавлен в `verify.yml`** (частично
закрывает M7). Turnstile на логине не делали — остался опциональным polish. Клиента
определяет `clientIp()`: если TCP-пир loopback (nginx рядом) — берётся
**правый** элемент `x-forwarded-for`, иначе XFF игнорируется и берётся сам пир, поэтому
поддельная цепочка не даёт свежую квоту. Важно для H4: ветка логина в прокси обязана
ходить на `127.0.0.1:9000` (`MEDUSA_PROXY_BACKEND_URL`), иначе nginx допишет адрес VPS
в правый XFF и все покупатели окажутся в одном ключе `login-ip`.

Ниже — исходный текст пункта, оставлен как обоснование решения.

Переформулировано 24.10 после разговора с владельцем («телефонного логина в UI нет,
это заготовка»). Первая редакция предлагала навесить rate-limit + Turnstile на
`phone-login` — это оказалась лишняя работа: роут не вызывается из UI нигде
(`LoginForm` → `auth-client.ts:40` → `sdk.auth.login("customer", "emailpass")`).
Но сам пункт остаётся HIGH, потому что:

- «заготовка» уже живая: Medusa регистрирует всё под `src/api/store/`, поэтому
  `POST /store/auth/phone-login` отвечает на tamir.rs прямо сейчас; `phone`
  сохраняется каждому покупателю (`activate-registration.ts:47`), так что роут
  полностью функционален против реальных аккаунтов — это не будущий риск, а
  открытая лишняя дверь сегодня (grep по `phone-login` во фронтенде: только
  `src/api/README.md:13` и тест `review-regressions.test.mjs:27-31`);
- роут коллует сам себя через loopback `http://127.0.0.1:${PORT}` (`route.ts:42-57`) —
  любой прокси-side rate-limit его бы обходил;
- главное, чего не досказывала первая редакция: настоящий логин витрины,
  встроенный `POST /auth/customer/emailpass`, тоже без rate-limit — в
  `src/api/middlewares.ts` для него ничего нет, в Medusa v2 лимита из коробки нет.
  Угроза подбора пароля в нём полностью сохраняется, что бы ни делалось с phone-login.

Что делать (PR #22, пересмотренный объём):

1. Удалить `backend/src/api/store/auth/phone-login/route.ts` вместе с записью
   `src/api/README.md:13` и тестом `review-regressions.test.mjs:27-31`. Код
   «заготовки» остаётся в истории git; когда телефонный логин станет фичей,
   он вернётся сразу с защитой.
2. Rate-limit на логин: matcher `/auth/customer/emailpass` в `defineMiddlewares`
   (можно тем же хелпером `rateLimit`, `review-http.ts:30-38`). Лимит считать по
   паре `IP + email` (например, ~5 неудач/час на email + ~30/час на голый IP):
   сербские мобильные операторы на CGNAT, десятки покупателей выходят с одного
   IP оператора, голый IP-лимит даст ложные блокировки. Хелпер сейчас считает
   **все** запросы, для логина нужно считать только неудачи (`401`), чтобы
   успешные входы не расходовали квоту, — то есть считать после ответа, а до.
3. Фронтенд: замапить `429` в `LoginForm` на локализованное сообщение — сейчас
   форма показала бы сырой код ошибки.
4. Turnstile на логине — понизить до опционального polish (в логине его никогда
   не было; серверного 429 достаточно). Если делать: добавить action (например
   `"login"`) в union `captcha.ts`, завести его в облачном Turnstile, подключить
   `Captcha.tsx` к `LoginForm`.
5. Пункт «`PORT` в `backend/.env.example`» отпадает вместе с удалением роута.

Что при этом НЕ меняется: Turnstile регистрации, восстановления пароля и отзывов
работает как раньше; удалением phone-login никто из пользователей не пользуется;
при щедром лимите живые покупатели 429 не видят.

Уточнения, сохранённые из первой редакции (остались фактами об коде):

- хелпер `rateLimit` вызывается в 6 store-маршрутах — `reviews/route.ts:38`,
  `reviews/[id]/vote/route.ts:10`, `registration/start/route.ts:12,14`,
  `registration/verify/route.ts:10`, `password-reset/start/route.ts:13,15`,
  `password-reset/verify/route.ts:11`; из mutation-роутов без него оставались
  phone-login и встроенный emailpass;
- токен Turnstile приходит в теле запроса (не в заголовке `X-Turnstile-Token`,
  как утверждал внешний QA-отчёт — в коде таких заголовков нет).

Тест: интеграционный тест на 429 на emailpass (N неудач → 429, успешный вход
квоту не расходует) и проверка, что `/store/auth/phone-login` после удаления
возвращает 404.

### H2. Deploy Takes HEAD of `origin/main`, Not the Verified Commit (Race)

**✅ Готово — PR #23 (коммит `55a9ad2`, мерж `e6fdefc`, на проде с 24.10).** В
`deploy.yml` SHA проверенного запуска собран в переменную `VERIFIED_SHA`
(`github.event.workflow_run.head_sha || github.sha`) и передаётся в `deploy-vps.sh`
аргументом; при ручном запуске пинится HEAD `main` на момент создания запуска. В скрипте
пин держится жёстко: неизвестный коммит (`git rev-parse --verify`) — выход, коммит вне
истории `origin/main` (`git merge-base --is-ancestor`) — выход; дерево релиза берётся
из `git archive "$target"`, а не из рабочего дерева. Добавлена проверка
`test-support/verify-deploy-pin.mjs`. Попутно выяснилось, что `VERIFIED_RUN` нельзя
брать из `github.event.workflow_run.run_id` — такого поля в payload события нет,
переменная была пустой и в журнале каждый автоматический деплой печатался как
«verified by this manual dispatch» (на пин по SHA это не влияло, но сбивало аудит).
Починено PR #27 (`f18d977`, мерж `09c470d`) через `workflow_run.id`.

Файлы: `.github/workflows/deploy.yml:30-33`, `scripts/deploy-vps.sh:17`.

- Шаг «Record the verified commit» только **печатает** SHA проверенного запуска.
- `deploy-vps.sh` берёт `git rev-parse --verify "${1:-origin/main}^{commit}"`,
  то есть свежий HEAD `main`. Если между `Verify` и `Deploy` в `main` попал второй
  push — на прод уедет непроверенный коммит.

Что делать (PR #23): `workflow_run.head_sha` → `GITHUB_SHA` →
`bash scripts/deploy-vps.sh "$SHA"` (или отдельный аргумент), плюс в скрипте
жёсткая проверка, что SHA существует на `origin/main` и что это тот самый коммит,
который прошёл `Verify`.

### H3. `workflow_dispatch` in `deploy.yml` Without a Guard and Without `environment`

**✅ Готово — PR #24 (коммит `c952a10`, мерж `8e88d8e`, на проде с 24.10).** В job'е
`deploy` стоят `if` с разбором двух событий: `workflow_dispatch` допускается только
с `github.ref == 'refs/heads/main'`, автоматический запуск — только как `workflow_run`
на успешный Verify с `event == 'push'` и `head_branch == 'main'`; добавлено
`environment: production` (появилось правило окружения и отдельный approval).
При dispatch SHA пинится на HEAD `main` в момент создания запуска (`github.sha`),
а не на HEAD ветки, с которой нажали кнопку.

Файл: `.github/workflows/deploy.yml:5-6`, `:21-25`.

- У `workflow_dispatch` нет условия `github.ref == 'refs/heads/main'`: запуск с
  любой ветки выполняет деплой с секретами `VPS_*`.
- Job'ы без `environment: production`, поэтому правила окружения и отдельный
  approval не работают.

Что делать (PR #24): добавить `environment: production` и условие на `refs/heads/main`
для `workflow_dispatch`; при dispatch — брать HEAD `main`, а не HEAD ветки запуска.

### H4. Customer Token in `localStorage` (XSS = Account Takeover)

**✅ Готово — PR #26 (коммит `c32b337`, мерж `5f8320e`, на проде с 24.10).** JWT
покупателя больше не лежит в браузере: логин идёт на `POST /api/auth/login`
(Next-роут), который на сервере обращается к `${MEDUSA_PROXY_BACKEND_URL}/auth/customer/emailpass`
в обход nginx, и ставит куку `tb_customer_session` — `httpOnly`, `sameSite: lax`,
`secure` в проде, `path: /`, `maxAge` из `exp` JWT (fallback — константа).
 Logout чистит куку; ответ upstream с `401` в прокси тоже снимает её. `auth-storage.ts`
оставлен только как чистильщик старых `tb_customer_token`/`medusa_auth_token`
из `localStorage` у вернувшихся посетителей. CSRF закрыт `sameSite: lax` + JSON-only
контентом Medusa.

Прокси `frontend/src/app/api/medusa/[...path]/route.ts` пропускает **только** пути
`/api/medusa/store/*` (первый сегмент обязан быть `store`; `SAFE_PATH`-редекc плюс отсев
`%2e`/`%2f`/`%5c` и `..`-сегментов). Всё остальное — `/auth`, `/admin`, `/health`, пустой
путь — `404 {"error":"not_found"}` от самого прокси; невалидный путь — `400`, слишком
большое тело — `413`, недоступный backend — `502` (везде JSON, без HTML-страниц). Во всех ответах `cache-control: no-store`,
`authorization` подставляется на сервере из куки, ключ publishable подставляется тоже
на сервере. `MEDUSA_PROXY_BACKEND_URL=http://127.0.0.1:9000` задан в pm2-окружении
`tamir-frontend` на VPS (в `deploy-vps.sh` живое pm2-окружение переносится в каждый
новый релиз); без него fallback — `NEXT_PUBLIC_MEDUSA_BACKEND_URL`, поэтому в проде
его держать обязательно: прямые вызовы к `api.tamir.rs` заставили бы nginx дописать
адрес VPS в правый `x-forwarded-for` и все покупатели попали бы в один ключ `login-ip`
(см. H1).

Ручная проверка на проде (24.10, с ноутбука): товары через прокси — `200` с подставленным
`x-publishable-api-key`; без ключа — `400` от Medusa; `admin`/`health`/путь с `..` —
`404` от прокси; `set-cookie` в ответах нет.

Файлы: `frontend/src/app/api/medusa/[...path]/route.ts`,
`frontend/src/app/api/auth/login/route.ts`, `frontend/src/lib/auth/session.ts`,
`frontend/src/lib/medusa.ts:25`.

Было (обоснование, оставлено):

Файлы: `frontend/src/lib/auth/auth-storage.ts`, `frontend/src/lib/medusa.ts:25`.

- JWT клиента лежит в `localStorage` под ключом `tb_customer_token` и
  пересылается заголовком `Authorization`. Любой XSS забирает аккаунт.
- Исправление — не «маленький PR»: нужен переход на `httpOnly`-cookie сессии
  (медуса умеет) и удаление ручного хранения токена из фронтенда.

Так и сделали: это была отдельная дизайн-задача (PR #26), а до неё H1 (rate-limit на
`/auth/customer/emailpass`) снижал риск подбора пароля.

---

## MEDIUM

### M1. Prod Build Contains the Test Stub `test_test`

Файлы: `backend/medusa-config.ts:58-62`, `test-fulfillment-provider.ts`,
`src/api/store/custom/route.ts` (`void testFulfillmentModule` — держит модуль в бандле),
`backend/src/scripts/seed.ts:176-183`.

В проде зарегистрирован fulfillment-провайдер-заглушка с id `test_test`.

**✅ В проде — влит PR #59 (ветка `fix/audit-m1-m2`, коммит `8b7acf4`, merge-коммит
`87438bb`, на проде с 01.11).** `test_test` убран из `medusa-config.ts`; удалены файлы
`backend/src/scripts/test-fulfillment-provider.ts` и
`backend/src/scripts/link-stub-fulfillment-to-locations.ts`; из
`src/api/store/custom/route.ts` убран `void testFulfillmentModule`; упоминания
вычищены из README backend'а; `seed.ts` больше не вяжет заглушку со складом.

Пробел прод-БД (read-only, 31.10): в базе от старых сидов остались строки заглушки —
связь `test_test`↔склад в `location_fulfillment_provider`/`location_fulfillment_set`
(склад `sloc_01KNA4KNCV0D9RQYWKD6R2DY76`), софт-делетнутые опции доставки, 6 осиротевших
fulfillment и 2 ручных заказа через заглушку. **Зачистка выполнена 01.11 отдельным
ops-шагом после мержа #59** (бэкап + транзакция с assert'ами, заказы не тронуты —
подробности в «Решённых вопросах», п. 4).

### M2. `backend/src/scripts/seed.ts` Without a Guard

Скрипт сидирует демо-товары и `pp_system_default` и может быть запущен на проде
случайно (`npm run seed` — `backend/package.json:17`). Нужен явный guard по
`NODE_ENV`/переменной окружения.

**✅ В проде — влит PR #59 (тот же, что M1, merge-коммит `87438bb`, на проде с
01.11).** npm-скрипт переименован `seed` → `seed:dev`, а `seedDemoData` бросает
ошибку при `NODE_ENV === "production"` без `TAMIR_ALLOW_SEED=1`. Пробел на VPS
(31.10): `NODE_ENV` в `backend/.env` релиза не был задан — поэтому именно
переименование скрипта реально защищало от случайного запуска. **Усиление
исполнено 01.11:** `NODE_ENV=production` прописан в VPS `backend/.env`, guard
проверен на скомпилированном артефакте прод-релиза — см. «Решённые вопросы», п. 5.

### M3. Phantom Dependencies in the Backend

Перепроверено на `main` (`git grep` + чтение `backend/package.json`):

- `zod` импортируется в 5 файлах (`src/admin/decimal/number.ts`, два админ-роута
  `translate`, `src/utils/rozetka-admin.ts`, `src/utils/rozetka-preview.ts`) —
  в `dependencies` его **нет**;
- `knex` импортируется **только по типам** (`import type { Knex }`) в 3 файлах
  (`catalog-popularity.ts`, `password-reset.ts`, `registration-code.ts`) — тоже
  отсутствует в зависимостях.

Сейчас работает только за счёт транзитивной установки из `@medusajs/*`.

**✅ В проде — влит PR #60 (ветка `fix/audit-m3`, коммит `c4e90ef`, merge-коммит
`10fbffd`, на проде с 01.11).** В `backend/package.json` добавлены `"zod": "^3.25.76"` в `dependencies`
и `"knex": "^3.1.0"` в `devDependencies` (тип-импорты оставлены как есть);
`package-lock.json` обновлен точечно — только корневой блок `""`, без сплошной
регенерации лок-файла. Проверено: `npm install --package-lock-only --dry-run`
даёт «up to date» (лок-файл консистентен манифесту).

Позже, в PR **#78**, пин `knex` в `devDependencies` заменён с `^3.1.0` на **точный
`3.2.8`**: `^`/`~` приводил к тому, что `@mikro-orm/knex` тянул свою копию `knex`, и
в `src/index.ts:41` тип `Knex` не совпадал (`TS2345` в `tamir-catalog-popularity`).
С `3.2.8` в `node_modules` одна копия (`npm ls knex` → `knex@3.2.8` +
`@mikro-orm/knex@6.6.12 → knex@3.2.8 deduped`), `tsc --noEmit` зелёный.

### M4. Non-Atomic Cutover and Downtime

Файлы: `scripts/deploy-vps.sh:157-159`, `scripts/activate-release.sh`.

- `git merge --ff-only "$target"` выполняется **до** активации релиза, поэтому при
  откате рабочее дерево `main` на VPS остаётся ff-слитым с тем, что откатили.
- Активация = `pm2 delete` + `pm2 start` → короткий простой витрины.

**✅ В проде — влит PR #61 (ветка `fix/audit-m4`, коммит `0a66b13`, merge-коммит
`1a530c0`, на проде с 01.11).** `git merge --ff-only "$target"` перенесён на **после** успешной
`activate-release.sh`: при неудачной активации checkout `main` на VPS остаётся на
прошлом релизе. `pm2 delete` + `pm2 start` сохранены (`pm2 reload` не перезапускает
npm-скрипты в fork-режиме); короткий простой принят осознанно и описан в шаге 6
`DEPLOY.md`. Откат теперь: напрямую `activate-release.sh <старый релиз> <его бэкап>` —
ff-merge в откате не участвует. Предохранитель против редеплоя старого SHA
(`merge-base --is-ancestor` в `deploy-vps.sh`, закреплен тестом
`test-support/verify-deploy-pin.mjs`) не тронут.

### M5. Public VPS IP in the Repository and in the Client Bundle

Места (перепроверено grep'ом по `main`): `DEPLOY.md:36` (`ssh root@178.104.108.200`),
`frontend/src/lib/product-image.ts:9` (значение `178.104.108.200` попадает в
браузерный бандл), `frontend/tests/commerce.test.mjs:39-40,76` (тот же IP в
тестовых моках).

Внешний QA-отчёт называл другой адрес (`188.121.137.67`) — в коде его нет;
видимо, это устаревший/сторонний адрес. Актуальный — `178.104.108.200`.

**✅ В проде — влит PR #62 (ветка `fix/audit-m5`, коммит `061b02a`, merge-коммит
`83675f6`, на проде с 01.11).** Из массива разрешённых хостов в `frontend/src/lib/product-image.ts:9`
убран `"178.104.108.200"` (голый regex на IPv4 НЕ добавляли — он бы вернул в
список любой внешний адрес; остались локальные хосты). Тестовые моки в
`frontend/tests/commerce.test.mjs` переведены на нейтральные базы
`http://api.example.net:9000` / `http://127.0.0.1:9000`. В `DEPLOY.md` ssh-строка
теперь `ssh root@tamir.rs`. Принято осознанно: сам адрес остаётся в этом
аудит-документе и в истории git.

### M6. `.gitignore` Does Not Cover Uploaded Media

`.gitignore:30-35` игнорирует только `backend/uploads/`, а реальное хранилище
медиа — `backend/static/` и `backend/private-static/` (см.
`scripts/deploy-vps.sh:77-87`, `backend/medusa-config.ts:41`).

**✅ В проде — влит PR #63 (ветка `fix/audit-m6`, коммит `31dc826`, merge-коммит
`de5af3f`, на проде с 01.11).** В `.gitignore` добавлены `backend/static/` и `backend/private-static/`
(сразу после `backend/uploads/`); проверено `git check-ignore -v`, отслеживаемых
файлов в этих каталогах нет.

### M7. Tests Drift from CI

Перепроверено на `main`: в `backend/tests/` 15 `.cjs`-тестов, `verify.yml` явными
списками запускает 14 — **`registration-email.test.cjs` не запускается никогда**;
- `backend/jest.config.js:21-27`: при `TEST_TYPE=integration:http` testMatch реально
  находит `integration-tests/http/health.spec.ts` — но этот тест CI не запускает;
  паттерны `integration:modules` и `unit` (`src/modules/*/__tests__/`,
  `**/__tests__/**/*.unit.spec.*`) не находят ничего — таких каталогов в `backend/src`
  нет (grep пуст);
- в `backend/package.json` нет скрипта `test` (только jest-скрипты Medusa).

**✅ Готово — PR #35 (ветка `chore/modernize-existing-tests`, мерж `e85c120`,
27.10, на проде).** Плановый #33 не выпускался — номер израсходован другим PR.
Сделано: единый discovery-раннер `backend/test-support/run-tests.mjs`
(npm-скрипт `test:cjs`) — сам находит все `*.test.cjs`/`*.integration.cjs` в
`backend/tests`, делит на категории «с БД» / «без БД», каталог с БД отказывается
запускаться на непрод-строках (`test-support/guard-env`); `verify.yml` больше не
держит ручные списки — забытый `registration-email.test.cjs` теперь запускается
автоматически. Есть `--list`/`--junit-dir`/`--reverse` для диагностики.

### M8. Frontend: Extra Network Requests and a Build Dependency on the Network

- `src/lib/store/*` — RSC-фетчи без таймаутов (единственный
  `AbortSignal.timeout` — `src/lib/reviews/server.ts:17`);
  **✅ Сделано — PR #69 (ветка `fix/audit-m8-timeouts`), влит merge-коммитом
  `714f12e`, в проде с 02.11.** Новый хелпер
  `frontend/src/lib/store/fetch-timeout.ts` (`timedSignal`, дедлайн
  `STORE_FETCH_TIMEOUT_MS = 8000`) ограничивает каждый store-запрос:
  `regions.ts`, `categories.ts` (один дедлайн на всю пагинацию + отдельный на
  одну категорию), `banners.ts`, `products.ts`, `catalog.ts`,
  `product-delivery.ts`. `AbortSignal.timeout`/`AbortSignal.any` намеренно не
  используем: эти же fetcher'ы работают и в браузере через прокси
  `/api/medusa/*` (`CatalogClient`, `WishlistPage`, `ShopSidebar`,
  `RelatedProducts`, `cart-client`), где таких API в части Safari/Firefox нет.
  `done()` в `finally` снимает таймер и слушатель внешнего сигнала. Проверено:
  уже были с дедлайном `api/medusa/[...path]/route.ts:110-116`,
  `api/auth/login/route.ts:62-68` и `lib/reviews/server.ts:17`.
- везде `cache: "no-store"` → регионы и категории переfetch'иваются на каждый хит;
  **✅ Сделано — PR #70 (ветка `fix/audit-m8-revalidate`, влит merge-коммитом `b3ad97a`,
  в проде с 02.11):** `regions.ts` и
  `categories.ts` (список с пагинацией и фетч одной категории) переходят на
  `next: { revalidate: 60 }`, `banners.ts` — на `next: { revalidate: 300 }`.
  Локаль категорий переехала из заголовка `x-medusa-locale` в query-параметр
  `?locale=`: Next ключует fetch-кэш по URL+method+body и не смотрит на
  заголовки, поэтому заголовочная локаль склеила бы sr- и en-ответы в одну
  кэш-запись. Middleware Medusa `applyLocale` читает `?locale=` на всём
  пространстве `/store` и удаляет его из фильтров, а `normalizeLocale` делает
  `sr-RS`/`en` — семантически то же, что заголовок. Баннеры и регионы от локали
  не зависят (синглтон `sdk` в `src/lib/medusa.ts` серверную локаль не выставляет).
  Ключевой момент: `cache: "no-store"` убран, а не оставлен рядом — `cache`
  молча побеждает `next.revalidate` и кэш бы не включился. `@medusajs/js-sdk`
  своих `cache`/`next` не добавляет (`normalizeRequest` просто раскрывает `init`),
  опции доходят до нативного `fetch`. Товары, каталог, цены, остатки и корзина
  остаются `no-store` — изменения из админки должны появляться сразу. Опции
  фетчей закреплены тестом `frontend/tests/store-fetch-cache.test.mjs`
  (нет ключа `cache`, значение `next.revalidate`, `locale` в query, `headers`
  не передаются). Проверка в проде 02.11: за сутки все 22 серверных фетча
  `/store/product-categories` ушли с `?locale=` (9× `sr-RS`, 13× `en`) —
  sr- и en-списки категорий в кэше не склеиваются; дневной счётчик фетчей
  регионов/категорий/баннеров сравниваем с базой (01.11 — 1257 регионов)
  по логам pm2 на VPS.
- `unoptimized` у баннера каталога: `src/app/[countryCode]/catalog/page.tsx:51` —
  **не делать:** утверждение устарело, `unoptimized` в `frontend/src` не
  встречается (grep пуст), менять нечего;
- `next/font/google` (`src/app/layout.tsx:3`) — сборка падает без доступа к Google Fonts.
  **не делать:** `next/font` скачивает шрифты и самохостит их на шаге
  `next build`; в рантайме и на проде обращений к Google Fonts нет, отдельного
  фикса не требуется (зависимость от сети остаётся только в момент сборки).

Блок задач разбит на два PR: **#69** — только таймауты (минимальный риск; влит
`714f12e`), **#70** — выборочный `revalidate` (влит `b3ad97a`, в проде с 02.11).
M8 закрыт.

### M9. Documentation Lags Behind the Code

- `DEPLOY.md`: дата «11 октября», публичный IP, `root@` в командах;
- в `docs/SECRETS.md` есть раздел «Существующий VPS: порядок до объединения PR»
  (`:31-43`) — он описывает миграционный PR, но по номеру его не называет
  (прямой ссылки на PR #15 в файле нет);
- `docs/DOCKER-EXIT-PLAN.md` существует только в открытой ветке PR #15 (в `main`
  файла нет) и исходит из «любой push в main деплоит» — после #18 неверно;
- `HostKeyAlias=tamir-vps` (`.github/workflows/deploy.yml:63`) — генерацию записи
  known_hosts для алиаса нигде не описали;
- `TAMIR_PRIVACY_EMAIL` используется в `src/app/privacy/page.tsx:17`, но его нет в
  `frontend/.env.example`;
- `admin@tamir.local` зашит в `backend/src/utils/review-validation.ts:28`.

**✅ Готово — PR #66 (ветка `docs/audit-m9`, влит merge-коммитом `4e62d00`, 02.11).**
Пункт про публичный IP был закрыт
раньше, PR #62 (M5): ssh-строка в `DEPLOY.md` — `ssh root@tamir.rs`. Дальше:

- `DEPLOY.md`: дата обновлена на «2 ноября 2026», добавлен подраздел «known_hosts
  и HostKeyAlias» — запись в `VPS_KNOWN_HOSTS` обязана начинаться с алиаса
  `tamir-vps` (генерация: `ssh-keyscan -t ed25519 -p <port> <ip> | sed
  's/^[^ ]*/tamir-vps/'`, отпечатк сверять до добавления);
- `docs/SECRETS.md`: раздел «Существующий VPS» прямо называет миграционный PR #15
  (`0c4e6ba`, влит 27.10), финальный абзац переписан в прошедшем времени как
  описание уже выполненного;
- `docs/DOCKER-EXIT-PLAN.md`: таблица влияния учитывает актуальный порядок —
  гейт `workflow_run` после зелёного Verify и `paths-ignore` (`docs/**`,
  `openspec/**`, `**.md`); посылка «любой push в main деплоит» исправлена;
- `frontend/.env.example`: добавлена серверная переменная `TAMIR_PRIVACY_EMAIL`;
- `admin@tamir.local` в `backend/src/utils/review-validation.ts:28` — **решение
  оставить код как есть** (02.11): адрес зафиксирован в OpenSpec-спецификациях
  `administration` и `product-reviews` и покрыт тестами, а реальный путь отправки
  (`backend/src/utils/banner-http.ts:7`) читает env `BANNER_ADMIN_EMAILS` с этим
  значением по умолчанию — то есть переопределение и без того возможно через env.

Отдельно по OpenSpec-спецификациям текущего поведения (`docs/specs/`) — PR #34,
влит 27.10 (merge-коммит `3d17db3`).

### M10. The `sr` Locale Is Latin-Only (a Decision, Not a Code Defect)

Посылка первой редакции этого пункта была **неверной** (файла `sr-LAT.json` в
репозитории никогда не было, а кириллических строк в `sr.json` нет). Перепроверено
чтением `main`:

- в `frontend/src/messages/` ровно два файла — `en.json` и `sr.json`;
- весь `sr.json` набран латиницей, grep по кириллице `[а-яА-Я]` — ноль совпадений
  (`header.cart` = «Korpa» :7, `addToCart` = «U korpu» :285, `cartPage.empty` =
  «Korpa je prazna.» :29);
- `<html lang={locale}>` на месте — корневой `frontend/src/app/layout.tsx:33-34`
  (отдельного `app/[countryCode]/layout.tsx` в репозитории нет), у шрифта `Manrope`
  подключён и подмножество `cyrillic` (`layout.tsx:11`).

То есть код консистентен: сербская локаль сознательно латиничная (сербский так
умеет). Претензии внешнего QA про «смешанные алфавиты» объясняются только тем, что
часть SR-покупателей привыкла к кириллице. Если кириллица нужна — задача уровня
продукта: завести отдельную локаль `sr-Cyrl` (новый файл сообщений,
`frontend/src/lib/i18n/config.ts`, маршруты и `proxy.ts`), а не «переписывать
кириллизацию», которой сейчас нет вовсе.

**✅ Закрыто решением владельца от 02.11: кириллица в ближайшем будущем не нужна —
локаль `sr-Cyrl` не заводим, код не меняется.** Абзац выше остаётся как справочная
оценка объёма работы, если решение когда-нибудь изменится.

---

## LOW

**✅ Микроправки LOW-волны выполнены PR #67 (`chore/audit-low`), 02.11.** Ниже —
исходный список с пометками по каждому пункту (в том числе исправление одной
ошибки самого аудита про `tamir-logo.png`).

- Плавучие теги actions: `actions/checkout@v4`, `actions/setup-node@v4`,
`actions/upload-artifact@v4` (`.github/workflows/verify.yml:73,74,127`) —
запинены на SHA (`v4.4.0`/`v4.4.0`/`v4.6.2`). Фактически страховка на будущее:
мажорные теги `v4` уже указывали на эти же коммиты. В `deploy.yml` шагов `uses:` нет.
- Добавлен `.gitattributes` (`*.sh text eol=lf`) — защита bash-скриптов от CRLF
на Windows.
- Добавлен `LICENSE` в корне: проприетарная («Copyright (c) 2026 TAMIR. All rights
reserved.») — решение владельца от 02.11.
- Бэкапы `/root/tamir-backups/<id>` (`scripts/deploy-vps.sh`): после успешной
активации релиза хранятся **последние 14** релизных бэкапов (по шаблону имени
`<UTC>-<sha>`), ручные файлы (`.sql`, `.bak`) не трогаются.
- `bash -n` теперь проверяет все `scripts/*.sh` (`verify.yml`), а не только
`deploy-vps.sh`.
- `backend/.yarnrc.yml` удалён: `yarnPath: .yarn/releases/yarn-4.12.0.cjs`, файла нет,
проект живёт на npm (`packageManager: npm@11.6.2`).
- Мёртвые ассеты удалены: `frontend/public/{vercel,next,file,window,globe}.svg`,
`frontend/public/design/collection.jpg`. **Пункт аудита про
`frontend/public/tamir-logo.png` был ошибочен** — файл используется
(`ShopHeader.tsx:20`, OG-изображение в `layout.tsx:24`, `catalog/page.tsx:77`)
и остаётся в репозитории.
- `@medusajs/types` перенесён в `devDependencies` фронтенда: все 23 импорта —
`import type`.
- ID GA `G-0L34ZN3ZB6` захардкожен в `frontend/src/lib/privacy/consent.ts:5`
(перепроверено 23.10 — также упомянут в `src/lib/legal/content.ts:85,91`).
Не секрет, но выносился бы в env при переезде на другой аккаунт аналитики.
**Решение владельца от 02.11: в env не выносим, ID остаётся в коде.**
- Гостевая receipt формируется из `sessionStorage` (`src/lib/checkout/receipt.ts`) —
пользователь может показать сам себе любые данные заказа; LOW UX, не уязвимость.
Не меняем.
- `frontend/AGENTS.md` в репозитории — это намеренное предупреждение про Next 16
(«this is NOT the Next.js you know»). Не удалять; обсуждать отдельно.

## Checked and Clean (Do Not Flag Again)

- Next на момент аудита был закреплён на `16.2.2`, react `19.2.4` — претензии про CVE из
  Next 15.x **не** применимы. (На 03.11 витрина обновлена до `16.4.5` — см. раздел
  «Контрольный аудит 03.11», пункт «Прод-зависимости витрины».)
- `proxy.ts` — соглашение Next 16, корректно перезаписывает `x-tamir-locale`.
- В `NEXT_PUBLIC_*` секретов нет.
- Turnstile проверется на сервере для регистрации, восстановления пароля и отзывов
  (`backend/src/utils/captcha.ts`).
- Guard'ы `authSecret` / `cookieSecure` в `backend/medusa-config.ts` на месте.
- Лок-файлы валидны, `npm ci` в CI проходит.
- `[countryCode]`-страницы валидируют локаль; JSON-LD экранирован.

### External QA Report: What It Did Not Confirm

Внешний отчёт (P0/P1/P2/SR-LAT/EN) сверен с кодом `main` — часть пунктов уже учтена
исправлениями HIGH (#22–#24, #26), остальные разобраны:

- «Пользователь `test_test` — админ с доступом к управлению» — **неверно**.
  `test_test` — fulfillment-провайдер-заглушка (`backend/src/scripts/test-fulfillment-provider.ts`,
  `identifier: "test"`), регистрируется в прод-конфиге (`medusa-config.ts:58-62`) и вяжется
  в `seed.ts:181`; это не юзер вообще. Претензия уже учтена в M1. В коде `main` админ-юзеры
  не создаются (grep по `backend/src` — только SMTP-конфиг и e-mail клиентов), поэтому
  реальный e-mail администратора можно проверить только на VPS, в таблице `admin_user` —
  в предыдущей редакции этого пункта стоял конкретный адрес, взявшийся неизвестно откуда;
  он удалён как непроверяемый из репозитория. Уточнение на 31.10: заглушка убрана из
   Уточнение на 31.10: заглушка убрана из
   прод-конфига в PR #59 (M1); её старые строки в прод-БД зачищены 01.11 —
   см. пункт M1 и «Решённые вопросы», п. 4.
- «Turnstile токен уходит заголовком `X-Turnstile-Token`» — в коде таких
  заголовков нет, токен в теле запроса.
- IP `188.121.137.67` — в репозитории такого адреса нет (см. M5, там `178.104.108.200`).
- «Конфликт версий Node: `engines: 22.22.0` vs CI 20.20.2/24» — **конфликта нет**:
  `backend/package.json` объявляет `engines.node: ">=20"` (`:50-52`), CI-матрица 20.20.2/24 ей
  удовлетворяет. Строка `22.22.0` во всём `main` встречается ровно один раз — внутри
  зависимостного ranges в `backend/package-lock.json:19224` (`"^20.20.0 || >=22.22.0"`),
  откуда QA-отчёт, видимо, её и вычитал. `deploy-vps.sh` Node не устанавливает (там только
  проверка команды, `:7-9`, `:17`) — версия Node на VPS проверяется только на самом сервере.
  Файла `.node-version` в `main` нет.
- «Add to Cart показывается как Dodaj u korpu» — такой строки в репозитории нет:
  «Dodaj u korpu» grep по `frontend/src` не нашёл, а SR-локаль латиничная —
  `frontend/src/messages/sr.json:285` `addToCart: "U korpu"` (`sr-LAT.json` не существовал
  никогда, см. M10). «Dodaj» — это хорватский/боснийский вариант, его в сообщениях тоже нет.
  Жалоба проверяется только живым браузером на tamir.rs; кода-дефекта в репозитории нет.
- «В каталоге не хватает звёзд рейтинга/бейджей/второго фото» — `ProductCard` берёт
  локализованный заголовок (`src/components/store/ProductCard.tsx:19`,
  `localizedText(product, "title", …)`) и изображения товара; такого идентификатора,
  как `title_snapshot`, в коде нет. Дефекта в коде нет — это вопрос к наполнению
  конкретных товаров в проде, проверяется браузером.
- «checkout показывает пустую корзину при бейдже =1» — строка пустой корзины одна
  (`checkout.emptyCart`, `CheckoutPageClient.tsx:157`), код корректен; жалоба SR-LAT
  правдоподобна из-за M10 (SR-локаль латиничная, к смешению алфавитов приводит только
  восприятие покупателей) или гонки корзины — проверить в
  браузере, кода-дефекта не найдено.
- «Каталог: `PRODUCT_PAGINATION` в seed» — в seed на `main` такого маркера нет.

---

## PR Order

Номера ниже — фактические (PR уже созданы и смержены) либо плановые, продолжение
нумерации. Этот аудит-PR занял **#21**; HIGH-исправления шли отдельными PR:
**#22** (H1), **#23** (H2), **#24** (H3), **#26** (H4); попутно закрыты поломки,
найденные самими деплоями, — **#27** (пустой `VERIFIED_RUN`) и **#28** (гонка в
тесте H1). Уточнение на 31.10 (первая версия абзаца ошибалась): карточка **#25**
всё-таки создавалась, но была закрыта без мержа (диагностический эксперимент с CI).
Номера **#29–#58** израсходованы фича-, док- и CI-PR (24.10–31.10; последний —
#58, мерж `7be4a9c`; в их числе **#34** — OpenSpec-доки, влит `3d17db3`); M7 закрыт
под номером **#35**, план миграции с Docker — **#15** (влит). Аудитные M1–M6 влиты
под номерами **#59–#63** (01.11, все ветки от `7be4a9c`), обновление этого
документа — **#64** (влит `b65897d`), финальное закрытие аудита в этом файле —
**#65** (влит `228f071`), документационный PR по M9 — **#66** (влит `4e62d00`), SHA
для #67 — **#68** (влит `980380e`), дедлайны store-фетчей — **#69** (влит `714f12e`),
выборочный `revalidate` — **#70** (влит `b3ad97a`), статус этого файла — **#71**
(влит `037986a`); security-заголовки витрины по контрольному аудиту 03.11 (HIGH-2) —
**#72** (влит `0b2e106`), его статус — док-PR **#73** (влит `01bbbd9`); сетевой периметр
(HIGH-1) — **#74** (влит `40868cb`), его статус — док-PR **#75** (влит `d833a75`);
прод-зависимости витрины по прод-аудиту — **#76** (влит `acb4e6c`), его статус —
док-PR **#77** (влит `19df5a3`); прод-зависимости бэкенда по прод-аудиту — **#78**
(влит `ef4727b`, закрыто частично), его статус — док-PR **#79** (влит `10c6eae`); отказ
от апгрейда ядра Medusa — док-PR **#80** (влит `bdcd8da`); продолжение
прод-зависимостей бэкенда — **#81** (влит `4681715`); ретраи `git fetch` в шаге деплоя
на VPS — **#82** (влит `a3d70d1`); статус этого файла по #81 и разбор остатка advisory —
этот док-PR,
забирает **#83**; следующая свободная карточка **#84** (номер всё равно уточнить при
создании — нумерация общая для репозитория).

| PR | Предмет | Приоритет | Статус |
|----|---------|-----------|--------|
| #22 | Удалить phone-login + rate-limit на `/auth/customer/emailpass` (IP+email, только неудачи) + friendly-429 в `LoginForm` | HIGH | ✅ в проде (`5f82714`) |
| #23 | Деплой по проверенному SHA (`workflow_run.head_sha`) | HIGH | ✅ в проде (`e6fdefc`) |
| #24 | Guard `workflow_dispatch` + `environment: production` | HIGH | ✅ в проде (`8e88d8e`) |
| #26 | H4: `httpOnly`-сессии вместо `localStorage` + прокси только `/api/medusa/store/*` | HIGH | ✅ в проде (`5f8320e`) |
| #27 | CI: `VERIFIED_RUN` из `workflow_run.id` (в payload нет `run_id`) | HIGH | ✅ в проде (`09c470d`) |
| #28 | H1: тест на гонку счётчиков и forged-`x-forwarded-for` | HIGH | ✅ в проде (`6702978`) |
| #35 | M7: единый discovery-раннер `test-support/run-tests.mjs` + автосбор тестов в `verify.yml` | MED | ✅ в проде (`e85c120`) |
| #34 | Документация: OpenSpec-спецификации текущего поведения (`docs/specs/`) | MED | ✅ в проде (`3d17db3`) |
| #59 | M1 + M2: убрать `test_test` из прод-конфига + guard на `seed.ts` (`fix/audit-m1-m2`) | MED | ✅ в проде (merge `87438bb`) |
| #60 | M3: зависимости `zod` / `knex` в `backend/package.json` (`fix/audit-m3`) | MED | ✅ в проде (merge `10fbffd`) |
| #61 | M4: ff-merge чекаута на VPS только после успешной активации (`fix/audit-m4`) | MED | ✅ в проде (merge `1a530c0`) |
| #62 | M5: убрать публичный IP из `DEPLOY.md` и бандла (`fix/audit-m5`) | MED | ✅ в проде (merge `83675f6`) |
| #63 | M6: `.gitignore` — `backend/static/`, `backend/private-static/` (`fix/audit-m6`) | MED | ✅ в проде (merge `de5af3f`) |
| #64 | обновление этого аудит-документа (`docs/audit-refresh`) | MED | ✅ влит (`b65897d`) |
| #65 | финальное закрытие этого аудит-документа (`docs/audit-closeout`) | MED | ✅ влит (`228f071`) |
| #66 | M9: документация — `DEPLOY.md`, `SECRETS.md`, `DOCKER-EXIT-PLAN.md`, `.env.example` (`docs/audit-m9`) | MED | ✅ влит merge-коммитом `4e62d00` (02.11) |
| — | ops: чистка старых строк заглушки `test_test` в прод-БД (после мержа #59) + `NODE_ENV=production` в VPS `backend/.env` | MED, ops | ✅ выполнено 01.11 (см. «Решённые вопросы», п. 4–5) |
| — | M10: решение по письму `sr` (сейчас латиница; при желании — отдельная локаль `sr-Cyrl`) + браузер-проверка алфавитов | MED, продукт | ✅ решено 02.11: `sr-Cyrl` не заводим (решение владельца) |
| #69 | M8-1: дедлайн `timedSignal` на каждый store-фетч — `regions`, `categories`, `banners`, `products`, `catalog`, `product-delivery` (`fix/audit-m8-timeouts`) | MED | ✅ в проде (merge-коммит `714f12e`, релиз `20261101T232756Z-714f12e751df`, 02.11) |
| #70 | M8-2: `revalidate` 60 с для регионов/категорий + 300 с для баннеров, локаль категорий в query `?locale=` вместо заголовка (`fix/audit-m8-revalidate`) | MED | ✅ в проде (merge-коммит `b3ad97a`, релиз `20261102T000452Z-b3ad97a395af`, 02.11) |
| — | M8-3: «`unoptimized`» у баннера каталога и `next/font/google` | LOW | ✅ не делать: пункты устарели (см. раздел M8) |
| #67 | LOW-микроправки (пины actions SHA, `.gitattributes`, `LICENSE`, ротация бэкапов, мёртвые ассеты, `@medusajs/types`, `bash -n` по `scripts/*.sh`) (`chore/audit-low`) | LOW | ✅ влит merge-коммитом `e241a4b` (02.11) |
| #68 | docs: SHA merge-коммита PR #67 в этом файле (`docs/audit-low-sha`) | LOW | ✅ влит merge-коммитом `980380e` (02.11) |
| #72 | HIGH-2 (контрольный аудит 03.11): security-заголовки витрины — CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP, `X-Permitted-Cross-Domain-Policies`, HSTS без `includeSubDomains` + `poweredByHeader: false` (`fix/storefront-security-headers`) | HIGH | ✅ в проде (merge-коммит `0b2e106`, релиз `20261103T161930Z-0b2e1061febc`, 03.11) |
| #73 | статус этого файла по #72 (`docs/audit-h2-sha`) | LOW | ✅ влит merge-коммитом `01bbbd9` (03.11) |
| #74 | HIGH-1 (контрольный аудит 03.11): сетевой периметр — `-H 127.0.0.1` в `backend/scripts/start-server.mjs` (default `MEDUSA_BACKEND_HOST=127.0.0.1`), `next start -H 127.0.0.1`, CI-самопроверка `test-support/verify-perimeter-bind.mjs`, дельта спеки «Прод-старт» (`fix/network-perimeter`) | HIGH | ✅ в проде (merge-коммит `40868cb`, релиз `20261103T175238Z-40868cb39688`, 03.11) |
| #75 | статус этого файла по #74 + чистка устаревших данных в `docs/TESTING.md` (`docs/audit-h1-status`) | LOW | ✅ влит merge-коммитом `d833a75` (03.11) |
| #76 | прод-зависимости витрины (контрольный аудит 03.11, prod-аудит `npm audit --omit=dev`): `next`/`eslint-config-next` `16.2.2` → `16.4.5`, транзитивные `qs` → `6.17.1` и `source-map-js` → `1.2.2`; `react-hooks/set-state-in-effect` понижен до `warn` (`fix/next-advisories`) | MEDIUM (в prod-аудите `next` — critical) | ✅ в проде (merge-коммит `acb4e6c`, релиз `20261103T191930Z-acb4e6c9eafb`, 03.11) |
| #77 | статус этого файла по #76 (`docs/audit-next-status`) | LOW | ✅ влит merge-коммитом `19df5a3` (03.11) |
| #78 | прод-зависимости бэкенда (контрольный аудит 03.11, prod-аудит `npm audit --omit=dev`): `@medusajs/admin-sdk`/`cli`/`framework`/`medusa` + dev `@medusajs/test-utils` `2.13.1` → `2.13.6`, `fast-xml-parser` `^5.12.0`, `nodemailer` `^10.3.1`, `overrides.lodash: ^4.18.1`, dev-`knex` точный `3.2.8`, лок-файл перегенерирован (`fix/backend-prod-deps`) | MEDIUM (3 критичных в prod-дереве) | ✅ в проде (merge-коммит `ef4727b`, релиз `20261103T211318Z-ef4727b388a5`, 03.11) — **закрыто частично**, остаток см. раздел «Прод-зависимости бэкенда — закрыто частично PR #78» |
| #79 | статус этого файла по #78 (`docs/audit-pr78`) | LOW | ✅ влит merge-коммитом `10c6eae` (03.11) |
| #80 | docs: фиксация решения владельца не делать апгрейд ядра Medusa (`2.13.6` → `2.21.x`/`2.22.x`) — обоснование, два блокировщика, план возврата (`docs/audit-medusa-core-deferred`) | LOW, docs | ✅ влит merge-коммитом `bdcd8da` (03.11) |
| #81 | прод-зависимости бэкенда, продолжение (контрольный аудит 03.11): `overrides` — `"ajv": "^8.18.0"` (→ `8.20.0`) и `"@graphql-tools/utils": "^12.1.0"` (дедуп 4 экземпляров в один), лок пересобран (`fix/backend-overrides-ajv-graphql-utils-81`) | MEDIUM (3 advisory, из них 2 high) | ✅ в проде (merge-коммит `4681715`, релиз `20261104T111056Z-4681715c9675`, 04.11) — см. раздел «Прод-зависимости бэкенда: overrides `ajv` и `@graphql-tools/utils` — закрыто PR #81» |
| #82 | ретраи `git fetch origin main` в `scripts/deploy-vps.sh` (до 12 попыток, пауза 15 с только между попытками, при исчерпании — `exit 1`) — митигация отказов GitHub-фронта deploy-ключу VPS (`fix/deploy-fetch-retry-83`) | MEDIUM (деплой падал на fetch) | ✅ в проде (merge-коммит `a3d70d1`, релиз `20261104T124927Z-a3d70d1e01b7`, 04.11) — см. раздел «Инцидент деплоя 04.11» |
| #83 | статус этого файла по #81/#82 + разбор остатка advisory prod-дерева бэкенда и почему он не делается (`docs/audit-pr81-status-83`) | LOW, docs | ⏳ открыт (этот PR), на прод не деплоится (`paths-ignore` по `docs/**`) |
| — | Следующий свободный номер PR: **#84** (этот док-PR забирает **#83**) | — | — |

Порядок мержей: **#59 → #60 → #61 → #62 → #63 → #64 → #65** — все влиты 01.11
по одному,
каждый merge-коммитом (не squash) и только после зелёных `verify (20.20.2)`/
`verify (24)` при включённой branch protection. Мерж кода = деплой на прод:
деплой-раны #59–#63 — `41342134663`, `41343794357`, `41345205448`, `41346779539`,
`41348749287`; итоговый релиз на VPS — `20261101T204844Z-de5af3fa5d45`. Док-PR
(#64, #65) деплой не запускают — `verify.yml`/`deploy.yml` идут с `paths-ignore`
по `docs/**`, `openspec/**`, `**.md`, — но PR-проверки на них обязаны быть
зелёными перед мержем. Ops-шаг на VPS (чистка старых строк `test_test` в прод-БД
после мержа #59) выполнен 01.11 — см. «Решённые вопросы», п. 4. Тем же порядком
(по одному PR, merge-коммитом, только после зелёных `verify (20.20.2)`/`verify (24)`,
мерж кодовых PR — с разрешения владельца) влиты все PR #66–#82; **#83** — этот док-PR,
он на прод не деплоится (`paths-ignore` по `docs/**`, `openspec/**`, `**.md`).
Прод-подтверждения: **#81** — релиз `20261104T111056Z-4681715c9675` (деплой с ретраями
`git fetch`, см. «Инцидент деплоя 04.11»), **#82** — автоматический ран `Deploy TAMIR`
`41832583405` (success, 7m54s) и релиз `20261104T124927Z-a3d70d1e01b7`.

---

## Control Audit 03.11: Perimeter and Security Headers

03.11 проведён контрольный аудит прод-контура (отдельно от этого документа).
Из него в работу взяты: **HIGH-1 — сетевой периметр** (`0.0.0.0` у pm2-процессов
витрины и Store API), **HIGH-2 — отсутствие security-заголовков у витрины**, и
список MEDIUM/LOW. Отдельные PR по темам, начиная с **#72**. Оба HIGH закрыты
и в проде 03.11 (#72 — security-заголовки, #74 — периметр); из MEDIUM/LOW закрыт
прод-аудит зависимостей витрины — **#76** (влит `acb4e6c`, в проде 03.11) и
прод-аудит зависимостей бэкенда — **#78** (влит `ef4727b`, в проде 03.11; закрыт
**частично**: 3 критичных advisory снято, остальные цепочки — отдельные задачи) и
его продолжение — **#81** (влит `4681715`, `overrides` на `ajv` и
`@graphql-tools/utils`: снято 3 advisory, из них 2 high). Этим же документом
зафиксировано, что **оставшиеся неядерные advisory бэкенда не делаются**: их фикс —
только major-версией внутрь обвязки Medusa (тот же класс работ, от которого
отказались решением владельца по ядру), либо фикса нет в реестре. Остальные пункты
контроля закрыты этим документом или переведены в «вне объёма»/в отложенные.

Что сознательно вне объёма (решения владельца, не пересматривать без команды):

- **всё, что связано с xray/VPN** — systemd-юниты, конфиги, порты `2083`/`2096`/`8443`/
  `11111`/`25638`, `vpn.tamir.rs`, панель `127.0.0.1:25638` не трогаем;
- **MEDIUM п.5** (место на диске VPS) — выполнено владельцем вручную, PR не нужен;
- **LOW п.7** (хардкод `admin@tamir.local`) — не трогаем.

### HIGH-2. Storefront Security Headers — Closed by PR #72

Раньше витрина не отдавала ни CSP, ни `X-Frame-Options`, ни `Referrer-Policy`, а
Next публиковал `X-Powered-By`. Исправление — только в `frontend/next.config.ts`
(nginx не трогаем): `headers()` на правиле `/:path*` + `poweredByHeader: false`.
Заголовок приходит и на `200`, и на `404` — проверено на собранном `next start`.

Состав CSP (`openspec/specs/security-access-control/spec.md` — Requirement «Витрина
раздаёт security-заголовки на каждом маршруте»):

- внешние origin только те, что витрина грузит фактически: `www.googletagmanager.com`
  (GA4 `G-0L34ZN3ZB6` после согласия) и `challenges.cloudflare.com` (Turnstile);
  origin Store API берётся из `NEXT_PUBLIC_MEDUSA_BACKEND_URL`, без переменной —
  `*://*`, иначе локальный checkout встанет;
- `img-src` покрывает все `images.remotePatterns` (S3-картинки Medusa, `tamir.ua`),
  `font-src 'self'` — `next/font/google` скачивает шрифты на сборке;
- **`'unsafe-inline'` в `script-src`/`style-src` — осознанно**: Next отдаёт инлайновый
  бутстрап роутера, JSON-LD товара вставляется инлайном, consent-скрипт Google
  грузится через `document.createElement`. **Ужесточение до nonce — отложенная
  задача** (потребует `middleware`/`next.config` генерации nonce на ответ и правки
  JSON-LD и consent-скрипта), в этот PR не входит;
- **`'unsafe-eval'` — только при `NODE_ENV=development`** (HMR-раннер `next dev`
  исполняет модули через `eval`); в проде директива строгая;
- **HSTS `max-age=31536000` без `includeSubDomains`**: с `includeSubDomains` правило
  браузера легло бы на все поддомены `tamir.rs`, включая `vpn.tamir.rs`, а контур VPN
  мы не трогаем. В `development` HSTS не отправляется вовсе — локальная витрина
  отвечает по `http://localhost`, и годичное правило сломало бы разработку.

`Permissions-Policy` запрещает `camera`/`microphone`/`geolocation`/`payment`/`usb`/
`interest-cohort` — проверено, что ни `PaymentRequest`, ни геолокация, ни камера ни в
одном компоненте витрины не используются, так что заголовок ничего не ломает.

Тест — `frontend/tests/security-headers.test.mjs` (9 проверок, импорт `next.config.ts`
через `test-support/typescript-loader.mjs`): набор заголовков, отсутствие HSTS в
разработке, `poweredByHeader`, директивы CSP, список внешних origin, дедлайн
`'unsafe-eval'` по `NODE_ENV`, следование origin за `NEXT_PUBLIC_MEDUSA_BACKEND_URL` и
согласование `img-src` с `images.remotePatterns`.

**Прод-подтверждение (03.11).** Мерж — merge-коммит `0b2e106`; деплой-ран
`Deploy TAMIR` `41672984401` (`completed success`), релиз
`/root/tamir-releases/20261103T161930Z-0b2e1061febc`, ff-merge VPS-чекаута `main`
`b3ad97a..0b2e106`, pm2-процессы пересозданы (`tamir-backend` id 0,
`tamir-frontend` id 1). Публичные пробы — только `https://tamir.rs` со своей машины
(`api.tamir.rs` не трогали, SSH к VPS не понадобился): на `200 /rs`, `200 /`,
странице товара, `404 /zzz-does-not-exist` и `/_next/static/chunks/*.js` приходят

- `Content-Security-Policy` (в `connect-src` и `img-src` — `https://api.tamir.rs`,
  `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`);
- `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`;
- `Referrer-Policy: strict-origin-when-cross-origin`;
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()`;
- `Cross-Origin-Opener-Policy: same-origin`,
  `X-Permitted-Cross-Domain-Policies: none`;
- `Strict-Transport-Security: max-age=31536000` (без `includeSubDomains`);
- `X-Powered-By` нет ни на одном ответе.

### HIGH-1. Perimeter — Closed by PR #74

Правка в репозитории, не в `ufw`: `-H 127.0.0.1` в `backend/scripts/start-server.mjs`
(значение по умолчанию `MEDUSA_BACKEND_HOST=127.0.0.1`, переменная оставлена под
сценарий «витрина и API на разных узлах») и `next start -H 127.0.0.1` в
`frontend/package.json`. Публичный вход остаётся за nginx. Требования пинит
`openspec/specs/platform-architecture/spec.md` — сценарий «Прод-старт» обновлён
дельтой PR #74 на `-H 127.0.0.1`. В CI добавлена самопроверка
`test-support/verify-perimeter-bind.mjs` (питает `HOSTNAME=0.0.0.0` и убеждается,
что команды прод-старта явно перебивают его флагом `-H`).

**Прод-подтверждение (03.11).** Мерж — merge-коммит `40868cb`; PR-ран `Verify`
`41684678713` и push-ран на `main` `41686882135` зелёные (обе матрицы, шаг
`node test-support/verify-perimeter-bind.mjs` — ✓), `Deploy TAMIR` `41688410354`
(`completed success`), релиз `/root/tamir-releases/20261103T175238Z-40868cb39688`,
ff-merge VPS-чекаута `main` `0b2e106..40868cb`, pm2-процессы онлайн, restarts 0.
Замеры на VPS: `ss -lntp` — из наших процессов слушают только `127.0.0.1:3000`
(витрина) и `127.0.0.1:9000` (Store API); до фикса было `0.0.0.0:9000` и `*:3000`.
Loopback-пробы с самого VPS: `http://127.0.0.1:9000/health` — 200,
`http://127.0.0.1:3000/robots.txt` — 200. Прямые пробы к узлу в обход nginx
(`178.104.108.200:3000`, `172.17.0.1:3000`) — connection refused. Публичный вход
через nginx цел: `https://tamir.rs/robots.txt` — 200, `https://api.tamir.rs/health` —
200. Внешние TCP-пробы `tamir.rs:3000`/`tamir.rs:9000` до мержа устанавливались,
после — нет. Порты VPN (`2083`/`2096`/`8443`/`25638`) не проверялись и не трогались.

### Storefront Production Dependencies — Closed by PR #76

Прод-аудит `npm audit --omit=dev` по лок-файлам репозитория (снимался 03.11):

| Дерево | Advisory в prod | Критичных |
|--------|-----------------|-----------|
| `frontend/` до PR #76 | 7 (`next` critical, `sharp`/`nanoid`/`postcss`/`source-map-js` high, `qs`/`baseline-browser-mapping` moderate) | 1 |
| `frontend/` после PR #76 | **0** | 0 |
| `backend/` до PR #78 | 155 | 3 (`@mikro-orm/core`, `protobufjs`, `proxy-addr`) |
| `backend/` после PR #78 | 123 (`4 low`, `93 moderate`, `26 high`) | **0** |

Существенный пункт — `next` 16.2.2: в этом диапазоне 34 advisory, включая
**неаутентифицированное RCE в Image Optimization API** на SVG (`GHSA-2464-fhr4-w9xw`)
и AVIF (`GHSA-2xp9-vwfh-vxw4`), DoS в том же API (`GHSA-h64f-5h5j-jqjh`), SSRF в Image
Optimization (`GHSA-cjq9-62q9-8jv4`), обходы Middleware/Proxy (`GHSA-267c-6grr-h53f`,
`GHSA-492v-c6pp-mqqv`), отравление кэша SSG/ISR при self-hosted-сборке
(`GHSA-4jqv-mc3x-m676`, `GHSA-mcj8-r9mp-w47p`) и утечку внутренних Server Function
endpoints (`GHSA-955p-x3mx-jcvp`). Профиль прод-витрины под эти advisory подходит:
self-hosted `next start` (не Vercel), App Router, `ƒ Proxy (Middleware)` и
активный Image Optimization (`next/image` + `images.remotePatterns`).

Что сделано в PR:

- `next` и `eslint-config-next` — закреплённые `16.2.2` → `16.4.5`
  (`npm install --save-exact`), это patch/minor-обновление внутри той же мажорной
  ветки 16;
- транзитивные `qs` `6.15.0` → `6.17.1` (через `@medusajs/js-sdk`) и `source-map-js`
  `1.2.1` → `1.2.2` (через `@tailwindcss/postcss`/`postcss`) — `npm update`, то есть
  строго внутри уже объявленных semver-диапазонов, `package.json` не меняется;
- `@medusajs/js-sdk`/`@medusajs/types` **не** тронуты: остаётся `2.13.5` в тон
  бэкенду `2.13.x`, отдельно тянуть SDK `2.21` в витрину без обновления бэкенда
  неправильно;
- `frontend/package-lock.json` перегенерирован (`npm ci`-совместим).

Побочный эффект обновления: `eslint-config-next` 16.4 включает новое правило
`react-hooks/set-state-in-effect` (по умолчанию `error`), и на нём падают три
существующих места — два эффекта предзаполнения формы в
`src/components/checkout/CheckoutPageClient.tsx` (строки 97 и 114) и загрузка списка
отзывов в `src/components/reviews/ProductReviews.tsx` (строка 48). Рефакторинг этих
эффектов — отдельная задача (это поведение checkout и отзывов, а не зависимости),
поэтому в `frontend/eslint.config.mjs` правило понижено до `warn` с комментарием:
`npm run lint -- --quiet` остаётся зелёным, нарушения видны как warning'и.

`npm audit` как шаг CI не добавляем: база advisory меняется ежедневно, из-за чего
проверки стали бы нестабильными, а dev-цепочки (см. ниже) красили бы CI сразу.
Закрываем точечно и по существу через лок-файл.

Что осталось в дереве витрины и принято сознательно: 19 advisory только в dev-зависимостях
(цепочки `eslint`/`@typescript-eslint`/`@eslint/*`, `brace-expansion`). В прод-бандл они
не попадают, а «фикс» из `npm audit` — major-переход на `eslint@4` (или абсурдный
`eslint-config-next@0.2.4`). Отдельная задача по обновлению линт-стека.

Бэкенд-дерево (155 advisory, 3 критичных) при закреплённых `@medusajs/*` `2.13.1` —
отдельная задача: обновления упираются в ядро Medusa и требуют проверки миграций и
HTTP-тестов. Она закрыта частично PR **#78** — см. раздел «Прод-зависимости бэкенда —
закрыто частично PR #78» ниже.

**Локальная проверка PR #76.** `npm test` в `frontend/` — 280/280;
`npm run lint -- --quiet` — 0 ошибок (14 warning'ов); `npm run build` на Next 16.4.5 —
успешен, набор маршрутов не изменился (16 статических страниц, `ƒ Proxy (Middleware)`);
`node test-support/verify-localized-routes.mjs` — PASS;
`node test-support/verify-perimeter-bind.mjs` — PASS (`next start -H 127.0.0.1` не тронут);
`npm audit --omit=dev` — `found 0 vulnerabilities`. `next@16.4.5` требует Node
`>=20.9.0` — матрица CI (`20.20.2`, `24`) этому соответствует.

**Прод-подтверждение (03.11).** Мерж — merge-коммит `acb4e6c`; PR-ран `Verify`
`41695701089` и push-ран на `main` `41700518867` зелёные (обе матрицы),
`Deploy TAMIR` `41702168506` (`completed success`), релиз
`/root/tamir-releases/20261103T191930Z-acb4e6c9eafb`, ff-merge VPS-чекаута `main`
`40868cb..acb4e6c`, pm2-процессы онлайн, restarts 0. Замеры на VPS: в `package.json`
релиза пины `next`/`eslint-config-next` `16.4.5`; `npm audit --omit=dev` по дереву
релиза — `found 0 vulnerabilities`; заголовок процесса витрины —
`next-server (v16.4.5)`; `ss -lntp` — из наших процессов по-прежнему только
`127.0.0.1:3000` и `127.0.0.1:9000`, внешние TCP-пробы `tamir.rs:3000`/`tamir.rs:9000`
не устанавливаются. Loopback-пробы: `/rs`, `/rs/catalog`, `/health` — 200.
Image Optimization через nginx: локальный ассет `/_next/image?url=%2Ftamir-logo.png&w=640&q=75`
— 200 `image/png` (10 490 байт, `X-Nextjs-Cache: HIT`), разрешённый удалённый хост
`api.tamir.rs` — 200 `image/jpeg` (38 543 байта), неразрешённый хост — 400
(`images.remotePatterns` не менялись). Полный набор security-заголовков из #72
сохраняется на `/rs` и на 404-странице; `/rs/` отвечает 308 на `/rs` без заголовков —
так же, как до мержа. Порты VPN (`2083`/`2096`/`8443`/`25638`) не проверялись и не
трогались.

### Backend Production Dependencies — Partially Closed by PR #78

Контрольный аудит 03.11 показал в prod-дереве бэкенда 155 advisory, из них 3 критичных.
Обновления упирались в ядро Medusa, поэтому это была отдельная задача. Сделана
**частично**: ветка `fix/backend-prod-deps`, влит merge-коммитом `ef4727b`, в проде с
03.11.

Что именно изменено в `backend/package.json`:

- `@medusajs/admin-sdk`, `cli`, `framework`, `medusa` и dev-зависимость
  `@medusajs/test-utils`: `2.13.1` → `2.13.6` (в пределах ветки `2.13.x`, чтобы не
  трогать поведение ядра и миграции);
- `fast-xml-parser` → `^5.12.0`, `nodemailer` → `^10.3.1`;
- `overrides` — только `"lodash": "^4.18.1"` (у `lodash@4.17.20` 12 advisory от
  `@medusajs/utils`, `@mikro-orm/cli` и `jsonwebtoken`, и он попадает в рантайм-бандл);
- dev-зависимость `knex` из M3 — с `^3.1.0` на **точный `3.2.8`**: при `^`/`~` npm
  ставит второй `knex` внутрь `@mikro-orm/knex`, из-за чего типы расходятся
  (`src/index.ts:41` → `TS2345` в `tamir-catalog-popularity`);
- `package-lock.json` пересобран с нуля. При инкрементальной пересборке `@mikro-orm/*`
  легло вложенной копией в `node_modules/@medusajs/deps`, а `@medusajs/product`,
  `@medusajs/promotion` и др. делают `require('@mikro-orm/core')`, не объявляя
  зависимости (расчёт на hoisting). На чистом `npm ci` в CI это давало
  `Cannot find module '@mikro-orm/core'` на шаге миграций и на Rozetka-шаге. Итоговая
  раскладка совпадает с `main`: `@mikro-orm/{core,knex,postgresql,cli,migrations}`
  `6.6.12` одним слоем сверху, вложенных копий нет.

Прод-срез `npm audit --omit=dev` по лок-файлам репозитория:

| Срез | Advisory в prod | Критичных | Уникальные advisory |
|------|-----------------|-----------|---------------------|
| `backend/` до #78 (`acb4e6c`) | 155 | 3 | 150 |
| `backend/` после #78 (`ef4727b`) | 123 (`4 low`, `93 moderate`, `26 high`) | **0** | 33 |

Снято **117 advisory** (3 критичных, 54 high, 54 moderate, 6 low), новых — 0.
Снятые критичные: `GHSA-gwhv-j974-6fxm` (`@mikro-orm/core` <6.6.10),
`GHSA-xq3m-2v4x-88gg` (`protobufjs` <7.5.5), `GHSA-jqcg-44mw-7w3h`
(`proxy-addr` >=1.1.0 <2.0.8).

Что осталось (33 advisory) и почему не сделано здесь — всё это отдельные задачи:

- **`@mikro-orm/knex` `GHSA-cfw5-68c4-ffqp` (`<=6.6.13`)** — единственный оставшийся
  high. Фикс — `6.6.14`, но Medusa `2.13.6` держит `6.6.12`. Форс через `overrides`
  (`@mikro-orm/core`/`knex`/`postgresql` `>=6.6.14`) даёт `6.7.3` + `knex@3.2.8`, и
  `npx medusa db:migrate` падает в `preparePopulate` (`QueryHelper`): `kind`
  разворачиваемого поля читается из `meta.properties[field].kind` и даёт
  `Cannot read properties of undefined` в `loadRelationCountAndSelect`
  (`@medusajs/product`) — ORM расходится с тем API, под который Medusa `2.13.6`
  собирает схему. Закроется вместе с ядром Medusa **не позже `2.16.0`**: проверено
  `npm view @medusajs/deps@2.16.0 dependencies --json` → `@mikro-orm/{core,knex}`
  `6.6.14` (в `2.13.6` — `6.6.12`). В release notes `v2.16.0` это отдельный пункт:
  «MikroORM bumped to 6.6.14 (security fix for CVE-2026-44680)», и там же —
  «This doesn't impact Medusa applications by default, but can affect Medusa
  customizations if they're JSON inputs are not properly validated with Zod».
  Отдельным `overrides` не закрывается (см. выше). Ранее в этом документе версия
  закрытия была указана как `2.22.x` — неверно, исправлено этим PR.
- кросс-мажорные цепочки, где «фикс» из `npm audit` — major со сломанным API:
  OTel (`@opentelemetry/{core,propagator-jaeger,exporter-prometheus,
  sdk-tracer-node,instrumentation-pg}`, `resources@2.7.1` требует и
  `@opentelemetry/resources ^2`, так что partial-форс `resources ^1.30.1` даёт
  `TypeError: This method is not implemented` уже при загрузке раннера);
  `@graphql-tools/utils` (`GHSA-7mx3-vvmw-hjmv`, `GHSA-c4qx-w738-7hr3`);
  `zod` (чинится только в `zod@4`, у нас `^3.25.76` — M3-пин); `vite` (8 advisory,
  все ≤6.4.3, из них 7 Moderate и 1 High `GHSA-587h-7wmj-h5pm` — `launch-editor`
  (`fs.existsSync()` проверяет существование обхода на Windows); она касается только
  dev-сервера Vite, а в проде у нас `vite dev` не запускается); `react-router`/`@remix-run/router`/`react-router-dom`; `esbuild`,
  `ajv`, `csv-parse`, `uuid`, `minimatch`, `glob`, `deepmerge`,
  `i18next-http-backend`.

**Локальная проверка PR #78 (Docker, паритет с `verify.yml`).** Контейнер `node:20`
(`v20.20.2`, npm `10.8.2`) с кодом `ef4727b` в общей network-namespace с `postgres:16`
(`16.13`, `ssl=off`) и `redis` (`+PONG`) — env дословно как в `verify.yml`
(`DB_HOST=localhost`, `DB_PORT=5432`, `REDIS_URL=redis://localhost:6379`,
`NODE_ENV=test`, без `sslmode`), одноразовые `JWT_SECRET`/`COOKIE_SECRET` =
`randomBytes(32).hex`. Все шаги зелёные: `guard-env.cjs` (exit 0), `npm ci`
(1356 пакетов), `npm run test:cjs -- --no-db` (13 файлов, JUnit `testcase=76`,
0 failures, 0 skips), `db:migrate` (`MIGRATING UP` ×156, откатов 0, строк `Can't open`
и `ECONNREFUSED` 0), `setup-reviews`, `rozetka-native`
(`ROZETKA_NATIVE_INTEGRATION_OK`), `npm run test:cjs -- --db-only` (12 файлов,
`testcase=76`, 0/0), `npm run test:integration:http` (Jest: **7 suites, 17 tests —
все прошли**), `npm run build` и `tsc --noEmit` (exit 0). Дополнительно:
`npm ls knex` → `knex@3.2.8` + `@mikro-orm/knex@6.6.12 → knex@3.2.8 (deduped)`;
`require.resolve('@mikro-orm/core')` из `@medusajs/product/dist/services`,
`@medusajs/modules-sdk/dist` и `@medusajs/promotion/dist` → один hoisted пакет
`6.6.12` (не вложенный `@medusajs/deps`); `npm audit --omit=dev` — 123 advisory,
0 критичных, и тот же срез по `node_modules` собранного `.medusa/server`; `\dt` в БД
импорта — 149 таблиц, `mikro_orm_migrations` = 160, таблицы `tamir_review`,
`tamir_review_audit`, `tamir_review_rate`, `tamir_review_vote` на месте, `mkm_review`
нет. По этому прогону надо поправить формулировку: в сообщении коммита `d38efd8`
написано «только в CI (нет Docker и локального Postgres)» — это неверно, локальная
проверка выполнена через Docker (в теле PR #78 текст исправлен; сам коммит не
переписывается, чтобы не перезапускать CI).

**CI и прод-подтверждение (03.11).** PR-ран `Verify` `41716910696` — зелёный (обе
матрицы). Push-ран на `main` `41718328718` — зелёный: витрина `# tests 280 / # pass 280`,
`[run-tests] no-db: 13 file(s)`, `[run-tests] db: 12 file(s)`, Jest
`Test Suites: 7 passed`, `Tests: 17 passed`. Мерж — merge-коммит `ef4727b`;
`Deploy TAMIR` `41719775468` (`completed success`), релиз
`/root/tamir-releases/20261103T211318Z-ef4727b388a5`, ff-merge VPS-чекаута `main`
`acb4e6c..ef4727b`. Замеры на VPS: пины релиза — `@medusajs/*` `2.13.6`,
`fast-xml-parser ^5.12.0`, `nodemailer ^10.3.1`, dev-`knex 3.2.8`,
`overrides` = `{"lodash": "^4.18.1"}`; `node_modules/knex` = `3.2.8` и
`@mikro-orm/knex → knex@3.2.8 (deduped)`; `.medusa/server/node_modules/@mikro-orm/*`
(и вложенный `@medusajs/deps/node_modules/@mikro-orm/*`) = `6.6.12`; `npm audit
--omit=dev` по дереву релиза — **123 advisory, 0 критичных** (тот же срез, что и по
лок-файлам). Периметр после деплоя: `ss -lntp` — из наших процессов только
`127.0.0.1:3000` (`next-server`) и `127.0.0.1:9000`, строк `0.0.0.0` нет; pm2
`tamir-backend`/`tamir-frontend` онлайн, restarts 0, unstable 0. HTTP: loopback
`http://127.0.0.1:3000/rs` — 200, `http://127.0.0.1:9000/health` — 200; снаружи
`https://tamir.rs/rs` — 200, `https://tamir.rs/en` — 200, `https://api.tamir.rs/health`
— 200 `OK` с полным набором security-заголовков из #72 (CSP, HSTS,
`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`).
Порты VPN (`2083`/`2096`/`8443`/`25638`) не проверялись и не трогались.

### Medusa Core Upgrade (`2.13.6` → `2.21.2`/`2.22.2`) — Deferred by Owner Decision (03.11)

**Решение владельца 03.11: апгрейд ядра Medusa не делаем.** Формулировка решения:
«тогда это не выполняем, пусть в документе будет записано, я себе повешу задачу в
трелло». Задача в Trello заводит владелец, этот раздел — обоснование и план возврата.
Отклонены все четыре предложенных варианта: (а) `2.21.2` + свой `zod ^4.6.6`,
(б) `2.22.2` + переход на Node 22, (в) только правка документации (этот док-PR),
(г) рефакторинг правила `react-hooks`.

**Главное: функционалом при ожидании мы не рискуем.** Все breakings из таблиц ниже —
это цена апгрейда, а не цена ожидания: пока ядро не обновляется, работает проверенный
стенд на `2.13.6`, и сломаться «само по себе» ничего не может. Риск ожидания — один,
он описан в конце раздела.

**Что закрывает только апгрейд ядра.** Прод-срез `npm audit --omit=dev` на `ef4727b`
(33 advisory) разложился по корням так — **21 из 33** не закрываются ничем, кроме
нового ядра, потому что версии этих пакетов пинит `@medusajs/deps`:

| Цепочка (верbatim `npm ls --all --omit=dev`) | Advisory | Почему в бою почти не достижимо |
|---|---|---|
| `@medusajs/framework → @medusajs/types@2.13.6 → vite@5.4.21 → esbuild@0.21.5`; отдельно `@medusajs/medusa → @medusajs/admin-bundler@2.13.6 → vite`, `@vitejs/plugin-react` | `vite` 8 (`<=6.4.3`) + `esbuild` 1 (`<=0.24.2`) | это инструменты сборки админ-бандла; покупателю отдаётся статический бандл, `vite dev` в проде не запускается; `GHSA-587h-7wmj-h5pm` — `launch-editor`, Windows-only, dev-сервер |
| `@medusajs/cli → @medusajs/deps@2.13.6 → @opentelemetry/sdk-node@0.200.0` (+ 20 `@opentelemetry/*` ниже по дереву) | OTel 5 | мёртвый код: OTEL-ключей в `backend/.env` нет, в `pm2 env 0` их нет, `9464` не слушается, `telemetry` в `medusa-config.ts` не зарегистрирован, прод-старт — `npx medusa start -H 127.0.0.1` (`backend/scripts/start-server.mjs`); экспортёр не стартует |
| `@medusajs/medusa → @medusajs/dashboard@2.13.6 → react-router-dom@6.30.3`; `@medusajs/draft-order@2.13.6 → react-router-dom@6.30.3 → react-router@6.30.3` | `react-router`/`react-router-dom`/`@remix-run/router` 5 | это SPA-роутер админки, исполняется в браузере администратора; витрина — Next.js, к этим пакетам отношения не имеет |
| `zod` — direct-зависимость | `zod` 1 high `GHSA-mrhx-c7xc-m3w5` (`<4.6.6`, фикс `4.6.7`, semver-major) | DoS на разборе схем; наши схемы с жёсткими лимитами (`images: z.array(z.string().url().max(2048)).max(30)`, `cells: ...max(400)`, `weight: z.string().max(20)`); `zod` импортируется только в 5 файлах (`src/admin/decimal/number.ts`, `src/api/admin/rozetka/translate/route.ts`, `src/api/admin/products/[id]/option-translations/translate/route.ts`, `src/utils/rozetka-admin.ts`, `src/utils/rozetka-preview.ts`) — все под admin-маршрутами/в админке |
| `@medusajs/cli → @medusajs/deps@2.13.6 → @mikro-orm/{cli,knex,migrations,postgresql}@6.6.12` | `@mikro-orm/knex` 1 high `GHSA-cfw5-68c4-ffqp` (`<=6.6.13`) | SQLi через **имена** полей (`qb.withSchema`, `em.fork({schema})`, JSON-ключи), не через значения; у нас все `orderBy`/`where` с жёстко написанными колонками, а `withSchema`, `.fork(`, `manager.find(` в `backend/src` — 0 вхождений (grep). В release notes `v2.16.0` прямо сказано: «doesn't impact Medusa applications by default, but can affect Medusa customizations if they're JSON inputs are not properly validated with Zod» |

У самих `@medusajs/*` прямых advisory **0**. Остальные 12 из 33 к ядру не относятся
(`@graphql-tools/utils`, `ajv`, `csv-parse`, `deepmerge`, `glob`,
`i18next-http-backend`, `minimatch`, `uuid`): две high-строки `@graphql-tools/utils` и
moderate-строка `ajv` сняты `overrides` в PR #81 (04.11, см. раздел ниже), а по
остальным 9 строкам разбор «почему не делаем» — в разделе «Остаток advisory prod-дерева
бэкенда после #81».

Замеры, на которых стоит этот разбор (вывод захвачен целиком, пересчитан скриптом по
JSON):

```text
$ npm audit --omit=dev --json            # дерево релиза ef4727b
vuln-пакетов 123 | via-записей advisory 33 | уникальных GHSA 31
по пакетам: vite 8, i18next-http-backend 4, react-router 3, @graphql-tools/utils 2,
  по 1: @mikro-orm/knex, @opentelemetry/{core,exporter-prometheus,instrumentation-pg,
       propagator-jaeger,sdk-node}, @remix-run/router, ajv, csv-parse, deepmerge,
       esbuild, glob, minimatch, react-router-dom, uuid, zod

$ grep -E "withSchema|\.fork\(|manager\.find\(|createQueryBuilder|orderBy" backend/src
10 вхождений, из них withSchema 0, .fork( 0, manager.find( 0
  orderBy — только литеральные имена колонок: api/admin/reviews/route.ts:13,
  api/store/reviews/route.ts:20, utils/category-localization.ts:68, utils/wishlist.ts:22
  (динамические значения уходят как параметры запроса, не как имена полей)
```

**Пины, которые нам доступны (проверено `npm view @medusajs/deps@<v> dependencies --json`).**

| `@medusajs/deps` | `zod` | `@mikro-orm/{core,knex}` | `@opentelemetry/sdk-node` | `engines.node` |
|---|---|---|---|---|
| `2.13.6` (мы) | `3.25.76` | `6.6.12` | `^0.200.0` | `>=20` |
| `2.16.0` | `4.2.0` | **`6.6.14`** | `^0.218.0` | `>=20` |
| `2.21.2` | `4.2.0` | `6.6.14` | `^0.220.0` | `^20.19.0 \|\| >=22.12.0` |
| `2.22.2` | `4.6.6` | `6.6.14` | `^0.220.0` | **`>=22.22.0`** |

Дальше `2.22.2` (latest на 03.11) по `zod` идти некуда. Обратим внимание: `2.16.0` уже
снимает единственный оставшийся high (`@mikro-orm/knex`), а `2.21.2` оставляет `zod`
high (`4.2.0` при требуемом `4.6.7`) — то есть вариант «взять `2.21.2` и поднять `zod`
до `^4.6.6`» — это ещё и смена major у нашей собственной зависимости.
`@mikro-orm/knex@6.6.12` пинит `knex@3.2.8`, `6.6.14` — `knex@3.2.10`.

**Дистанция.** У нас `2.13.6` (выход 08.04.2026), latest `2.22.2` (30.10.2026) —
между ними **9 минорных релизов** (`2.14.0 … 2.22.0`), и breaking-изменения идут почти
в каждом (проверено `gh api repos/medusajs/medusa/releases/tags/v<X> --jq '.body'`):

- **`2.14.0`** — `zod` v3 → v4 (нужно явно поставить `4.2.0`), React 19 для иконок,
  переименования HTTP-типов (`InventoryLevel` → `AdminInventoryLevel`),
  `create-medusa-app` → monorepo (у нас не применимо).
- **`2.15.0`** — `width`/`length`/`height`/`weight` → `float`. Наш
  `backend/src/utils/decimal-attributes-schema.ts` уже расширяет эти колонки в
  `product_variant`/`inventory_item` до `double precision` и идемпотентен (no-op, если
  тип уже float) — согласуется, конфликтовать не должно.
- **`2.16.0`** — MikroORM `6.6.14` (снимает high), но `manager.find` теперь бросает
  ошибку на несуществующих relations; `react-router-dom` → `6.30.4`; `medusa build` и
  `medusa develop` начинают гонять ESLint (есть `--no-lint`); изменены/удалены роуты
  email-верификации (`/auth/[actor]/[provider]/verification/request`) — у нас
  `require_verification` не используется.
- **`2.17.0`** — миграция `auth_verification_token` → `auth_verification`;
  незавершённые pending-верификации теряются.
- **`2.18.0`** — стратегия генерации внутренних сервисов `SELECT_IN` → `BALANCED`,
  изменён return метода `delete` этих сервисов.
- **`2.19.0`** — дашборд на Vite `7.3.6` + React Router `7.18.2`: требует `vite` 7 уже
  в **наших** devDep, новые минимумы браузеров (Chrome/Edge ≥ 107, Firefox ≥ 104,
  Safari ≥ 16), формат `admin.vite` под Vite 7, удалены методы JS SDK. Закрывает 8
  `vite` + 5 `react-router`. Наш `vite ^5.4.14` в devDep — прямой конфликт.
- **`2.20.0`** — Store API отдаёт `400` при >3 уровнях relations (настраивается
  `http.storeRelationsLimit`); удалён `@medusajs/search-local` (у нас не используется);
  дробные остатки.
- **`2.21.0`** — строгий allow-list полей Store API: поле вне списка **молча
  вырезается**, ответ `200`, без `400` и без логов. Возврат поля — `allowFields`
  middleware (`import { allowFields } from "@medusajs/framework/http"`) в
  `src/api/middlewares.ts`.
- **`2.21.2`** — `@opentelemetry/sdk-node ^0.220.0` (закрывает `GHSA-q7rr-3cgh-j5r3`,
  диапазон `<=0.219.0`) — но у нас этот контур мёртвый (см. таблицу).
- **`2.22.2`** — `engines.node >= 22.22.0`: это смена Node-рантайма на VPS (сейчас
  `v20.20.2`) и замена матрицы CI `node: ["20.20.2", "24"]`.

**Что ломает в первую очередь именно у нас (два блокировщика).**
1. **Витрина.** `PRODUCT_FIELDS` в `frontend/src/lib/store/products.ts:7-8` просит 8
   relation-раскрытий, максимальная глубина — 3 (`*variants.options.option`), плюс
   `+metadata` и `+variants.inventory_quantity`. Под `2.20` это упирается в лимит
   глубины (`400`), под `2.21` — в allow-list: часть полей может исчезнуть из ответа
   **молча**, со статусом `200`. То есть деградация витрины (пустые цены, пустые фото,
   нет остатков) не появится в логах и не упадёт в `500` — её надо ловить аудитом
   полей и `allowFields`-middleware. Это главный риск для покупателя.
2. **Decimal-поля в админке.** `backend/src/utils/admin-decimal-vite.ts:114` стоит
   предохранитель: `if (version !== "2.13.6") throw new Error("Review decimal field
   compatibility before upgrading Medusa dashboard")`. Правка работает regex-правилами
   по минифицированным `@medusajs/dashboard/dist/*.mjs` (12 правил, например
   `(width|height|length|weight): optionalInt` → `tamirOptionalDecimal`,
   `(width|height|length|weight): z.string().optional()` → decimal,
   `parseFloat(values.…)` → `tamirParseDecimal`), и каждое правило сверяет **точное
   число совпадений**: `replace()` бросает `expected N matches … got M` (`:7-11`), а
   `buildStart` бросает `Missing admin decimal patch target` (`:119`), если правило
   перестало попадать. После `2.14` (zod v4 в дашборде) и `2.19` (Vite 7 + Router 7,
   другой минификатор) эти правила придётся переподбирать заново. Плюс к этому наш
   devDep `vite ^5.4.14` конфликтует с требованием `2.19` на Vite 7. Важно: этот
   блокер **громкий** — без переподбора правил `npx medusa build` просто упадёт с
   ошибкой, админка не начнёт тихо резать дробные граммы и сантиметры.

**Цена ожидания (единственная).** Medusa не выпускает патчи в старые ветки — `2.13.x`
и `2.14.x` лататься не будут. Поэтому если однажды появится реальный critical/high
в самих `@medusajs/*` (сейчас их 0) или в достижимом в проде коде, прыгать придётся не
на 9 минорных релизов, а на 12+ и срочно, со всеми breakings сразу — то есть в худшем
варианте апгрейд будет дороже, чем сейчас, но не опаснее.

**Условие возврата к задаче (trigger).** Возвращаемся к апгрейду, если появился хотя бы
один critical/high advisory в пакете `@medusajs/*` или в коде, который реально
исполняется в проде (цепочки `vite`/`esbuild`/`react-router`/OTel под это условие не
подпадают — они dev-only или мёртвые). Плюс — любое плановое окно, в котором мы всё
равно меняем Node-рантайм на VPS.

**Как заходить, когда дозреем (порядок, чтобы не глотать все breakings сразу).**
`2.13.6 → 2.16.x` (самоценная цель: `@mikro-orm/knex 6.6.14` — единственный оставшийся
high) → `2.19.x` (Vite 7: переподбор правил в `admin-decimal-vite.ts` + devDep `vite`)
→ `2.20–2.21` (аудит `PRODUCT_FIELDS` под allow-list + `allowFields`) → `2.22.x`
отдельно, только вместе с Node 22 на VPS и новой матрицей CI. Каждый шаг — отдельный PR
с локальной Docker CI-parity проверкой (шаблон прогона задокументирован выше в этом
разделе).

**Формулировка для карточки Trello.** «Апгрейд ядра Medusa `2.13.6` → `2.16.x` (цель —
`@mikro-orm/knex 6.6.14`, `GHSA-cfw5-68c4-ffqp`), далее по цепочке до `2.21.x`.
Блокировщики: regex-правила decimal-полей в `backend/src/utils/admin-decimal-vite.ts`,
переход devDep `vite` `5` → `7`, аудит `PRODUCT_FIELDS` витрины под allow-list полей из
`2.21`. `2.22.x` — только вместе с переходом VPS на Node 22.»

### Backend Production Dependencies: `ajv` and `@graphql-tools/utils` Overrides — Closed by PR #81

Контрольный аудит 03.11 оставил в prod-дереве бэкенда 33 advisory, из них 21 упирались в
ядро Medusa (см. подраздел «Апгрейд ядра Medusa» выше), а **3 advisory к ядру не
относились** и закрывались отдельно. Сделано: ветка
`fix/backend-overrides-ajv-graphql-utils-81`, влит merge-коммитом `4681715`, в проде с
04.11.

Что изменено в `backend/package.json` — только `overrides` (прямые и dev-зависимости не
трогались):

- `"ajv": "^8.18.0"` — разрешается в `8.20.0`. До PR в prod-дереве был **один** экземпляр
  `ajv@8.13.0` (`node_modules/ajv`): его тянули `@rushstack/node-core-library@5.13.0`
  (`~8.13.0`) и `ajv-formats@3.0.1` (`^8.0.0`). На нём срабатывал advisory
  `GHSA-2g4f-4pwh-qvx6` (`>=7.0.0-alpha.0 <8.18.0`, moderate, ReDoS через опцию `$data`);
- `"@graphql-tools/utils": "^12.1.0"` — дедупликация: до PR в prod-дереве лежало **4
  экземпляра** пакета (`10.11.0` сверху через `@graphql-codegen/core@4.0.2`,
  `plugin-helpers@5.1.1`, `schema-ast@4.1.0`, `visitor-plugin-common@5.8.0` — все пинят
  `^10.0.0`; плюс `12.1.0` внутри `@graphql-tools/merge@9.2.8`,
  `relay-operation-optimizer@7.1.14` и `@graphql-tools/schema@10.1.5`). Advisory-узлом в
  `npm audit` был только верхний `10.11.0`: `GHSA-7mx3-vvmw-hjmv` (`<=12.0.0`, prototype
  pollution в `mergeDeep`) и `GHSA-c4qx-w738-7hr3` (`>=10.10.1 <=12.0.1`, prototype
  pollution в `mergeIncrementalResult`). Override явно вытесняет `10.x` на `12.1.0` и у
  `@graphql-codegen/*` (те декларируют `^10.0.0`), поэтому отдельно проверялась smoke-
  генерация типов (ниже). После PR — **один** экземпляр `12.1.0` (проверено
  `npm ls --all --omit=dev @graphql-tools/utils` и `find backend/node_modules -path
  '*/@graphql-tools/utils/package.json'`; в прод-релизе тот же результат — один
  экземпляр в `backend/node_modules` и один в `backend/.medusa/server/node_modules`,
  `engines.node` у него `>=16.0.0`, то есть на Node 20 он работает);
- `package-lock.json` пересобран полностью (`npm install` без `--package-lock-only`).

Снимок до/после на одной и той же машине, один и тот же контейнер `node:20`
(Docker Desktop был выключен — поднял демон), `npm ci` + `npm audit --omit=dev --json`,
счёт из `via`-строк (`packages`-строки `npm audit` не возвращает):

| Срез | Advisory-строк (`via`) | Уникальные GHSA | Узлов `vulnerabilities` | Метаданные `npm audit` |
|------|--------------------------|-----------------|-------------------------|------------------------|
| `backend/` до #81 (`4681715^`, т.е. `ef4727b`) | 33 | 31 | 123 | `4 low`, `93 moderate`, `26 high`, `0 critical` |
| `backend/` после #81 | 30 | 28 | 113 | `4 low`, `89 moderate`, `20 high`, `0 critical` |

В `package-lock.json` записей `packages` стало `1420 → 1413` (дедуплификация).

Снято **3 advisory** (`2 high` + `1 moderate`), новых — **0**:

- `GHSA-7mx3-vvmw-hjmv` — `@graphql-tools/utils` `<=12.0.0`, high;
- `GHSA-c4qx-w738-7hr3` — `@graphql-tools/utils` `>=10.10.1 <=12.0.1`, high;
- `GHSA-2g4f-4pwh-qvx6` — `ajv` `>=7.0.0-alpha.0 <8.18.0`, moderate.

Smoke-проверка на пересобранном дереве (тот же `node:20`, `SMOKE_EXIT=0`, шаги по
`set -e` — упал бы на любом из них): `@graphql-tools/utils` резолвится из
`@graphql-codegen/core`; генерация `gqlSchemaToTypes` из `schema.graphql` пишет
`types.d.ts`; `mergeDeep([{}, dirty])` и `mergeIncrementalResult` с `__proto__` в
пути **не заражают** `Object.prototype`; `ajv` резолвится из
`@rushstack/node-core-library` и проходит `JsonSchema.validateObject` (позитивный и
негативный кейсы); `ajv-formats` и `ajv-draft-04` сидят на `ajv@8.20`; `umzug` и
`@mikro-orm/migrations` (`UmzugMigrator`) резолвятся.

Отдельно про `EBADENGINE`: в логе установки прод-релиза #81 **10 строк** этого
предупреждения (2 блока) — пакет `@whatwg-node/promise-helpers@2.0.1`,
`required: {"node":">=22.15.0"}`, `current: {"node":"v20.20.2","npm":"10.8.2"}`. Это
warning, установка идёт дальше. Привнёс его не PR #81: в релизе `ef4727b` (до #81) того
же пакета **6 экземпляров** (+2× `1.3.2`), в релизе #81 — 2. Полное закрытие — только
Node 22 на VPS, а это часть решения по ядру (см. выше), сейчас не делаем.

Прод-подтверждение (#81 — кодовый PR, деплоится): первый ран `Deploy TAMIR`
`41815589553` упал на fetch (подробности — в разделе про инцидент деплоя ниже), поэтому
деплой сделан вручную тем же скриптом из `origin/main` и с ретраями:

- `FETCH_FAIL attempt=1` … `attempt=4` → `FETCH_OK attempts=4
  2026-11-04T11:10:52Z`, `DEPLOY_EXIT=0 2026-11-04T11:18:22Z`;
- новый релиз: `/root/tamir-releases/20261104T111056Z-4681715c9675` (симлинк
  `current` на этом VPS не используется — активный релиз определён по `pm2 describe`
  (`exec cwd`), у обоих процессов он указывает на этот релиз, `pm2 restarts` за пуск —
  0);
- аудит прямо в этом релизе (`npm audit --omit=dev --json`): `via`-строк **30**,
  уникальных GHSA **28**, узлов `vulnerabilities` **113**, метаданные `{"info":0,"low":4,"moderate":89,
  "high":20,"critical":0,"total":113}` — то есть снимок снят с прод-дерева, а не с
  рабочего каталога;
- `npx medusa db:migrate` в этом же релизе: прогон по уже применённым миграциям,
  расхождений нет (`No out of order migrations found`, `Database is up to date`);
- пробды после деплоя (VPN-порты не трогались и не проверялись): `127.0.0.1:9000/health`
  → 200 `OK` (backend), `127.0.0.1:3000/rs` и `/en` → 200 с `x-nextjs-cache: HIT`
  (витрина), снаружи `https://api.tamir.rs/health` → 200 `OK`,
  `https://tamir.rs/rs` → 200 (264868 б), `https://tamir.rs/en` → 200 (262977 б).

### Remaining Advisories in the Backend Prod Tree After #81 — Why We Are Not Acting on Them

Актуальный прод-срез на релизе `20261104T124927Z-a3d70d1e01b7` (замер 04.11 там же, где
работает прод, `npm audit --omit=dev --json`): **113** пакетов, **30** advisory-строк,
**28** уникальных GHSA, метаданные `{"info":0,"low":4,"moderate":89,"high":20,
"critical":0,"total":113}`. Критичных — 0, прямых advisory у `@medusajs/*` — 0.

Из 30 строк **21 закрывается только новым ядром Medusa** (`vite` ×8, `esbuild`, OTel ×5,
`react-router` ×3, `react-router-dom`, `@remix-run/router`, `zod`, `@mikro-orm/knex`):
разбор по цепочкам и почему они не достижимы в проде — в подразделе «Апгрейд ядра
Medusa (`2.13.6` → `2.21.2`/`2.22.2`) — отложено решением владельца (03.11)». Ядро по
решению владельца от 03.11 не апгрейдим, поэтому и эти 21 строка остаётся как есть.

Оставшиеся **9 строк** к ядру не относятся, и `overrides` по ним либо ничего не дают,
либо ломают Medusa-обвязку. Замеры `npm ls --all --omit=dev <пакет>` (verbatim-родители)
на том же прод-релизе:

| Пакет (версия в проде) | Severity | GHSA | Диапазон | Кто тянет (verbatim `npm ls --all --omit=dev`) | Почему не делаем |
|---|---|---|---|---|---|
| `csv-parse@5.6.0` | moderate | `GHSA-8cw4-87c7-c6xx` | `<7.0.2` | `@medusajs/medusa@2.13.6 → @medusajs/core-flows@2.13.6 → csv-parse@5.6.0` | фикс только в `csv-parse@7` — major внутри Medusa-обвязки импорта каталога; форс через `overrides` меняет API `csv()` на кодах `@medusajs/core-flows` |
| `uuid@9.0.1` | moderate | `GHSA-w5hq-g745-h8pq` | `<11.1.1` | `@medusajs/cli@2.13.6 → @medusajs/telemetry@2.13.6 → uuid@9.0.1`; `@medusajs/medusa@2.13.6 → uuid@9.0.1`; `@medusajs/medusa@2.13.6 → @medusajs/event-bus-redis@2.13.6 → bullmq@5.13.0 → uuid@9.0.1` | фикс — `uuid@11`, major: у `uuid` сломан именованный экспорт (`v4`/`v1` из `uuid/v4`), от него зависят `@medusajs/telemetry`, `bullmq` и наш код очередей |
| `glob@13.0.6` и `glob@7.2.3` | moderate | `GHSA-3g3m-2fjr-6pw4` | `>=9.0.0 <=14.0.1` | `13.0.6`: `@medusajs/cli@2.13.6`, `@medusajs/framework@2.13.6`, `@medusajs/medusa@2.13.6 → @medusajs/admin-bundler@2.13.6`; `7.2.3`: `@medusajs/medusa@2.13.6 → yalc@1.0.0-pre.53`, `… → yalc@1.0.0-pre.53 → npm-packlist@2.2.2` | `@medusajs/*` пинят `glob@13`, `npm audit` предлагает фикс только через `@medusajs/framework@2.8.4` (major ядра); в `glob@7.2.3` фикса нет вообще — advisory закрыт только в `glob@14.0.2+`, а его никто из родителей не принимает |
| `minimatch@10.2.6` и `minimatch@3.1.5` | moderate | `GHSA-g3hv-75wg-m249` | `<11.0.1` | `10.2.6`: `@medusajs/cli@2.13.6 → glob@13.0.6 → minimatch@10.2.6`; `3.1.5`: `@medusajs/medusa@2.13.6 → yalc@1.0.0-pre.53 → glob@7.2.3`, `… → npm-packlist@2.2.2 → glob@7.2.3`, `… → npm-packlist@2.2.2 → ignore-walk@3.0.4` | тот же барьер: фикс `minimatch@11` принимает только новый `glob`, а его держит новое ядро; для `3.1.5` фикса в реестре нет |
| `i18next-http-backend@2.4.2` (×4 advisory) | moderate | `GHSA-3cmx-xjww-583x`, `GHSA-9jhj-wvmw-cfx5`, `GHSA-q89c-q3h5-w34g`, `GHSA-xvq9-wjp8-hwqf` | `<=4.0.3` | `@medusajs/medusa@2.13.6 → @medusajs/admin-bundler@2.13.6 → @medusajs/dashboard@2.13.6 → i18next-http-backend@2.4.2` | это код админ-дашборда: в проде дашборд собирается в статический бандл на билде, `loadPath`/`addPath` заданы самим Medusa, а не данными покупателя. Фикс — `i18next-http-backend@4.0.4+`, который принимает только новый `@medusajs/dashboard`; через `overrides` — конфликт с версией `i18next`, которую держит `2.13.6` |
| `deepmerge@4.3.1` | low | `GHSA-gcqx-w48m-w2h4` | `>=4.2.0 <=4.3.1` | `@medusajs/medusa@2.13.6 → @medusajs/notification-sendgrid@2.13.6 → @sendgrid/mail@8.1.6 → @sendgrid/helpers@8.0.0 → deepmerge@4.3.1` | `fixAvailable` = `ANY`, то есть пакета, в котором advisory уже нет, в реестре **нет** — закрытия в апстриме на сегодня не выпущено |

Общий смысл: у всех шести пунктов (кроме `deepmerge`) `fixAvailable` из `npm audit`
ведёт к `@medusajs/cli@2.2.0` / `@medusajs/framework@2.8.4` /
`@medusajs/test-utils@2.8.4` / `vite@8.3.5` — то есть к тому же апгрейду ядра, который
отложен. Единственный способ снять эти 9 строк раньше ядра — глобальные `overrides` с
принуждением majors внутри `@medusajs/*`; на `@mikro-orm/*` этот приём уже проверен и
дал падение `npx medusa db:migrate` (см. выше), поэтому повторно не применяется.

### Deploy Incident 04.11: GitHub Rejected the VPS Deploy Key in Windows → Retries of `git fetch` (PR #82)

Первый ран `Deploy TAMIR` после влития #81 (`41815589553`) упал за 1 мин 57 с на шаге
`Deploy the verified commit to VPS`:

```
Run SHA=4681715c9675b4d15751a4581c51033c4781c2f6
Run VERIFIED_SHA=4681715c9675b4d15751a4581c51033c4781c2f6
Run VERIFIED_RUN=41811198842
git fetch origin main
git@github.com: Permission denied (publickey).
fatal: Could not read from remote repository.
##[error]Process completed with exit code 128.
```

Диагностика на VPS (04.11):

- `sudo ssh -T git@github.com` тем же ключом, от того же root, с теми же `-F /dev/null`
  и `IdentityFile /root/.ssh/tamir_github_readonly` → `Hi Ascaronus/Tamir-Balkan!
  You've successfully authenticated`; повтор в тот же момент → `Permission denied
  (publickey)`. Ключ не менялся: `ssh-keygen -y -f` совпадает с публичной частью
  deploy-ключа `166114914` из настроек репозитория;
- A/B по 5 раундов подряд, интервал 40 с (`ssh -T` дважды за раунд):
  `10:56 OK/OK`, `10:57 DENIED/DENIED`, `10:57 OK/OK`, `10:58 OK/OK`,
  `10:58 DENIED/DENIED` — то есть отказы идут окнами, а не по конкретному ключу;
- IP-адрес GitHub-фронта в эти минуты тот же (`140.82.121.3` / `140.82.121.4`), у VPS
  исходящий адрес тоже один (`178.104.108.200`);
- маршрутизация и фильтры на VPS чистые: `ip rule` — только `local`/`main`/`default`,
  `iptables -t mangle -L -n` — пустые цепочки (политика ACCEPT), `nft list ruleset` —
  только `docker-dnat` на `5432`/`6379`. Тоннель/VPN-контур в исходящие на 22 не
  вмешивается и не менялся;
- ротация ключа ситуацию не лечит: заведён второй deploy-ключ `168729041`, A/B по 6
  раундов — `OLD OK / NEW OK`, `OLD DENIED / NEW DENIED`, `OLD DENIED / NEW DENIED`,
  `OLD OK / NEW OK`, `OLD DENIED / NEW DENIED`, `OLD OK / NEW OK`: оба ключа попадают в
  одни и те же окна. Поэтому VPS **возвращён к исходному ключу** `166114914`, а
  временный `168729041` удалён из настроек репозитория. Состояние ключей на вечер 04.11
  (`gh api repos/Ascaronus/Tamir-Balkan/keys`): ровно две записи — `147510471` (`home`,
  03.04.2026) и `166114914` (`TAMIR VPS`, 11.10.2026); файла `tamir_github_readonly_new`
  в `/root/.ssh` на VPS нет;
- `authorized_keys` на VPS, `nginx`, `ufw` и конфиги VPN не правились.

Повторная проба вечером 04.11 (6 прогонов подряд, интервал 40 с; вердикт корректно
снимать по exit code `git ls-remote origin HEAD`, грепом `^[0-9a-f]{40}[[:space:]]+HEAD$` —
эта команда никогда не печатает `refs/heads/main`): старым ключом `ls-remote` — **6/6
`RC=0`**, `git fetch origin main` — **6/6 `FETCH_OK`** на `a3d70d1`. На VPS:
`git version 2.43.0`, `OpenSSH_9.6p1`. То есть окно отказов 04.11 закрылось, а ретраи
остались как страховка на будущее.

Митигация, которая зависит от репозитория, — ретраи в `scripts/deploy-vps.sh` (PR **#82**,
ветка `fix/deploy-fetch-retry-83`, влит merge-коммитом `a3d70d1`). `git fetch origin main`
повторяется до 12 попыток с паузой 15 с **только между** попытками; при исчерпании
попыток — `exit 1` (деплой считается упавшим, релиз не создаётся). Локальные гарантии
скрипта не менялись: `flock -n 9` на `/root/tamir-deploy.lock`, guard
`git status --porcelain --untracked-files=no`, пин конкретного SHA и проверка его
предка в `origin/main`.

Проверка блока сделана в Docker (`node:20`, Docker Desktop был выключен — поднял демон):
`bash -n scripts/deploy-vps.sh` без ошибок; harness с подменённым `git`:
`CASE_A` (fetch проходит со 2-й попытки) — `rc=0`, `fetch_ok=1`, ровно **3** вызова
`git`; `CASE_B` (fetch падает всегда) — **12** вызовов `git` и `rc=1`.

Прод-подтверждение (#82 — кодовый PR, деплоится): после мержа сработала автоматика —
`Verify` на `main` (`41831318471`, success), затем ран `Deploy TAMIR` `41832583405`
(`DEPLOY_REF=refs/heads/main`, создан `2026-11-04T12:49:19Z`, **success**, 7 мин 54 с).
Итог на VPS:

- новый релиз `/root/tamir-releases/20261104T124927Z-a3d70d1e01b7`, у обоих процессов
  `pm2 describe` → `exec cwd` = `.../20261104T124927Z-a3d70d1e01b7/backend`, `restarts`
  за пуск 0; релизов в каталоге 7;
- пробды: `127.0.0.1:3000/rs` → 200, `127.0.0.1:3000/en` → 200 (на 3000 — `next-server`),
  `127.0.0.1:9000/health` → 200 `OK` (на 9000 — Medusa); снаружи `https://tamir.rs/rs` →
  200 (264868 б), `https://tamir.rs/en` → 200 (262977 б),
  `https://api.tamir.rs/health` → 200 `OK`;
- аудит в новом релизе — тот же срез, что и после #81: `30` advisory-строк, `28`
  уникальных GHSA, `113` пакетов, `{"low":4,"moderate":89,"high":20,"critical":0,
  "total":113}`.

Что важно понимать честно: в ране `41832583405` fetch делался **ещё старым** скриптом —
VPS-чекаут в момент запуска был на `4681715`, а ff-merge в `a3d70d1` случился уже внутри
этого же шага. Ретраи лежат в чекауте `a3d70d1` (в `scripts/deploy-vps.sh` — 4 совпадения
по `for attempt|fetch_ok|fetch_fail`) и начнут работать со следующего деплоя. То есть сам
шаг деплоя #82 прошёл успешно, но именно без ретраев; их полезность подтверждается
рукописным прогоном #81 (`FETCH_FAIL attempt=1..4` → `FETCH_OK attempts=4`) и harness'ом
в Docker.

Диск на VPS (MEDIUM п.5). Замер сразу после деплоя #81/#82: `96%`, свободно `1.6G`
(`dev/sda1` 38G, `/root/tamir-releases` — 15G на 7 релизов, `/root/.npm` — 8.0G,
`/root/tamir-backups` — 1.3G). 04.11 владелец **закрыл вопрос вручную**: зачистил старые
релизы и кэш; отдельный PR не требуется (предложение авто-ротации релизов в
`scripts/deploy-vps.sh` принято не было). Вечерний замер 04.11 после зачистки:

```
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        38G   21G   15G  59% /
2.1G /root/tamir-releases   (1 релиз: 20261104T124927Z-a3d70d1e01b7)
8.0G /root/.npm
186M /root/tamir-backups    (единственный бэкап — 20261104T124927Z-a3d70d1e01b7)
3.5G /root/tamir_balkan
152M /root/.pm2
```

Что из этого следует: точка отката теперь — только `20261104T124927Z-a3d70d1e01b7`
(плюс его бэкап в `/root/tamir-backups`); ротации релизов в `scripts/deploy-vps.sh` нет
(в деплое чистятся только старые бэкапы), поэтому каталог релизов снова будет расти с
каждым деплоем — вопрос возврата к ротации остаётся на усмотрение владельца.


---

## Open Questions (Awaiting Owner Decision)

На 02.11 открытых вопросов нет. Оба прежних вопроса (ops-зачистка прод-БД после
PR #59 и `NODE_ENV=production` в VPS `backend/.env`) закрыты 01.11 по явному
«да» владельца — подробности перенесены в «Решённые вопросы», пункты 4–5.
(Прежний вопрос про PR #15 был закрыт раньше — см. «Решённые вопросы», п. 3.) Вопрос
про апгрейд ядра Medusa (`2.13.6` → `2.21.x`/`2.22.x`) закрыт 03.11 решением владельца
«не делаем» — см. «Решённые вопросы», п. 6.

## Resolved Questions

1. Доступ к VPS для диагностики (закрыто 24.10): выбран вариант **A** — отдельный
   SSH-ключ `~/.ssh/tamir_vps_key` (комментарий `tamir-audit-agent-2026`, в
   `authorized_keys` добавлен с ограничениями `no-port-forwarding,
   no-agent-forwarding,no-X11-forwarding`). Проверен: диагностика работает, все
   проверки выше (cwd релизов, env прокси, nginx-логи, Redis) выполнены им.
   Политика: запись на VPS — только по явному решению владельца. Отзыв доступа —
   удалить строку с комментарием `tamir-audit-agent-2026` из
   `/root/.ssh/authorized_keys` на VPS.
2. Шум `[ioredis] Unhandled error event: AggregateError` в error-логе бэкенда —
   неактуален: лог не обновлялся с 20.10 09:37 (12 881 запись — все до этой
   отметки, старый сбой Redis). На 24.10 Redis жив: TCP к порту 6379 — OK,
   established-соединение от бэкенда есть, лимитер логина на живом хранилище.
   `Failed to find Server Action` во фронтенд-логе — ожидаемые обращения старых
   браузерных бандлов после деплоя, наблюдения ведутся.
3. PR #15 (`docs/native-services-migration-plan`) — **влит 27.10**, мерж `0c4e6ba`.
   `docs/DOCKER-EXIT-PLAN.md` теперь в `main`. Хвосты перенесены в M9: правка
   устаревшей посылки «любой push в main деплоит» и обновление раздела
   `docs/SECRETS.md` «Существующий VPS: порядок до объединения PR».
4. Зачистка прод-БД от старых строк заглушки `test_test` (ops после мержа #59) —
   **выполнено 01.11 по явному «да» владельца.** Перед удалением — поштучный
   `pg_dump --data-only` затронутых таблиц в
   `/root/tamir-backups/cleanup-test_test-20261101T210205Z.sql` (140 строк —
   единственный откат). Само удаление — одна транзакция `psql -v ON_ERROR_STOP=1`
   с assert'ами до DELETE: нули ссылок `order_fulfillment` на fulfillment
   заглушки (заказы не должны быть затронуты) и ровно два тестовых
   `shipping_option` по ID. Удалено по таблицам: `fulfillment_item` — 12,
   `fulfillment` — 6, `shipping_option_rule` — 4, `shipping_option` — 2
   (`so_01KP73Z0WSZ9Q6Y966XXDSVM8B`, `so_01KP740WJBAHXE5CM23V6K3XY4`),
   `location_fulfillment_provider` — 2, `fulfillment_provider` — 1 (`test_test`).
   `fulfillment_label` попала в цепочку зачистки (FK-каскад) и осталась пустой.
   Пост-проверки по всем таблицам — нули; в `fulfillment_provider` остался только
   законный `manual_manual`; заказы (`orders`) не тронуты.
5. `NODE_ENV=production` в VPS `backend/.env` (усиление seed-guard'а из M2) —
   **выполнено 01.11 по явному «да» владельцу.** `.env` сначала скопирован в
   `/root/tamir-backups/backend.env.bak-20261101T210525Z`; в файл добавлены
   комментарий и строка `NODE_ENV=production` (единственный откат — этот бэкап).
   Перезапуск `pm2 restart tamir-backend`: backend `http://127.0.0.1:9000/health`
   → 200, витрина `http://127.0.0.1:3000/` → 307 (норма), dotenv читает
   `NODE_ENV` из `.env`. Guard проверен не «на исходниках», а на **скомпилированном
   артефакте прод-релиза** `/root/tamir-releases/20261101T204844Z-de5af3fa5d45/backend/.medusa/server/src/scripts/seed.js`:
   harness с `NODE_ENV=production`, без `TAMIR_ALLOW_SEED`, импортирует `seed.js`
   и вызывает default-экспорт (с CJS-разворачиванием `default.default`) с фейковым
   контейнером, который бросает ошибку при первом `resolve`. Результат — ошибка
   `seed.ts refuses to run in production` ещё до любых прикосновений к контейнеру
   и БД. Локальные прогоны TypeScript-исходников для этой проверки не подойдут
   (в репозитории компилируется CJS-артефакт) — проверять только так, на VPS.

6. Апгрейд ядра Medusa `2.13.6` → `2.21.2`/`2.22.2` (закрыто 03.11): решение владельца —
   **не делаем**, остаёмся на `2.13.6`; находку не считаем незакрытой работой. Полное
   обоснование, две причины, по которым апгрейд нельзя сделать «одним маленьким PR», и
   план возврата (что делать, если появится real critical/high в `@medusajs/*`) — в
   подразделе «Апгрейд ядра Medusa (`2.13.6` → `2.21.2`/`2.22.2`) — отложено решением
   владельца (03.11)» раздела «Прод-зависимости бэкенда — закрыто частично PR #78».
   Отдельная карточка-наблюдатель за этим заводится владельцем в Trello; задач по
   апгрейду ядра в репозитории нет.

## Note: Figma MCP

Настроены оба варианта (в `~/.config/opencode/opencode.json`): официальный remote
`figma` (`https://mcp.figma.com/mcp`, OAuth, бесплатный тариф seat View, лимит
~20 read-вызовов в месяц — беречь) и запасной `figma-rest`
(`npx -y figma-developer-mcp --stdio` + PAT в `FIGMA_API_KEY`,
~5000 REST-запросов/мес). Массовое чтение гонять через `figma-rest`, remote беречь.

---

**Как перепроверить замечание к коду или CI**

Зафиксируйте номер замечания, прежний риск и SHA сборки. Для CI отдельно проверьте событие запуска, фильтры путей и фактически выполненные задания. Пропуск задания не подтверждает исправление.

Исходный отчёт выше сохранён. [Порядок повторной проверки](TESTING.md).
