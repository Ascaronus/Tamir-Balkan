# Sitemap, Robots and Google Search Console

[Reading a URL report](#reading-a-url-report) · [Current verification](#current-verification) · [Check via the API on November 10, 2026](#check-via-the-api-on-november-10-2026) · [What Is Included in the Sitemap](#what-is-included-in-the-sitemap) · [Indexing and Expected Exceptions](#indexing-and-expected-exceptions) · [Checking and Submitting](#checking-and-submitting) · [Staging Is Closed to Search Engines](#staging-is-closed-to-search-engines)

## Reading a URL report

Сначала разделите три значения. URL из отчёта показывает проверяемую страницу. Canonical в исходном HTML показывает выбор сайта. Выбранный Google адрес относится к последнему обработанному обходу.

| Наблюдение | Следующий шаг |
| --- | --- |
| В отчёте отмечен редирект с `/` | Проверить 308 и конечную страницу `/rs`. Для неё отдельно сверить ответ 200 и canonical |
| Вариант с `v_id` объединён с другим URL | Сравнить ссылку на конкретный вариант и чистый URL товара |
| Английская карточка не найдена в карте | Проверить готовность перевода, доступность карточки и директивы индексации |
| В опубликованном HTML исправление есть, а отчёт прежний | Сопоставить время выпуска и последнего обхода. Сохранить результаты проверки опубликованной страницы |

Ниже разнесены [проверка текущей версии](#current-verification), [отправка карты](#checking-and-submitting) и датированные наблюдения. Не используйте старые показатели в качестве текущих данных.

## Current verification

После [изменений метаданных](PRODUCT-SEO.md#editorial-metadata) проверьте опубликованный HTML для /rs, /en, категории и двух похожих товаров на обоих языках. Сравните title, description, H1, canonical и взаимные sr/en. Убедитесь, что Product.name совпадает с H1, а последний item в BreadcrumbList ведёт на чистый адрес товара. В 404 не должно быть одновременных index и noindex. Отдельно проверьте noindex тестового домена.

В инспекторе URL сравните заявленный и выбранный Google canonical и дату последнего обхода. Для оценки результата сравнивайте одинаковые периоды по стране, устройству и URL с учётом сезона. [Таблица предложений](seo/SEO_METADATA.csv) фиксирует исходную проверку. Текущие данные сайта могут отличаться при изменении ассортимента. [Запросы](seo/SEO_KEYWORDS.csv) остаются гипотезами до сверки с фактическими показами.

Публичные файлы: [robots.txt](https://tamir.rs/robots.txt) и [sitemap.xml](https://tamir.rs/sitemap.xml). Источники реализации — `frontend/src/app/robots.ts`, `sitemap.ts`, общий SEO-код витрины `frontend/src/lib/seo.ts` и `backend/src/api/middlewares.ts`.

## Check via the API on November 10, 2026

В ресурсе `sc-domain:tamir.rs` была ошибочно отправлена HTML-страница
`https://tamir.rs/rs/catalog/hats` как sitemap: API показывал одну ошибку.
Запись удалена через Sitemaps API; правильный `https://tamir.rs/sitemap.xml`
отправлен повторно. После чтения Google: 42 URL, errors=0, warnings=0.
Поле `contents.indexed` в Sitemaps API не используется для вывода об индексации:
фактические решения проверяются отдельно через URL Inspection.

Доменный ресурс включает все поддомены. Наличие `test.tamir.rs` в отчёте само по
себе не означает индексацию. Для отчёта только по прод-витрине можно использовать
URL-prefix ресурс `https://tamir.rs/`; стенд всё равно должен оставаться noindex.

HTML-метаданные публичных страниц теперь проверяют Host через `pageRobots`:
дочерние metadata не должны заменять noindex корневого layout на index.
Canonical/hreflang/sitemap/JSON-LD используют фиксированный `https://tamir.rs`,
независимо от значения NEXT_PUBLIC_SITE_URL. Только tamir.rs/www.tamir.rs
разрешены как хосты индексируемой витрины; backend имеет отдельную политику.

## What Is Included in the Sitemap

- Обе главные: `/rs` и `/en`, без перенаправления в каталог.
- Локализованные страницы terms/privacy/cookies.
- Все доступные витрине SR-товары, а EN-товары — только с готовыми английскими названием/описанием и адресом.
- Непустые публичные категории с локализованными адресами и индексируемые страницы пагинации каталога/категорий.

Загрузка товаров проходит все страницы Store API, а не ограничивается первой сотней. Учитываются публикация, канал продаж и доступность записи витрине. Черновики не обязаны совпадать по количеству с sitemap. Новые доступные товары появляются без деплоя. `lastmod` товара берётся из корректного `updated_at`.

Первая страница общего `/rs/catalog` канонизирована на `/rs`, `/en/catalog` — на `/en`. Фильтры и сортировки не создают отдельные записи sitemap. Пары SR/EN связаны hreflang; для неготового EN-товара не публикуется ложная готовая альтернатива. [Критерии EN](LOCALIZATION.md).

## Indexing and Expected Exceptions

| Ситуация в Search Console | Поведение проекта |
| --- | --- |
| Страница с переадресацией | Прежние категории/служебные URL ведут на текущий адрес. Старые товарные URL возвращают 404 без перенаправления |
| Вариант с canonical | `?v_id=...`, сортировка и фильтры указывают на основную страницу. Вариант товара при этом остаётся выбранным в интерфейсе |
| `noindex` | Кабинет, корзина, checkout, заказ, внутренний поиск, пустые категории и неготовые EN-карточки исключены намеренно; 404 также может содержать noindex |
| Google выбрал другой canonical | Проверьте конечный ответ, canonical/hreflang, внутренние ссылки и sitemap одного и того же URL; не отменяйте полезные redirects ради исчезновения строки отчёта |

`robots.txt` блокирует `/api/`. Приватные страницы доступны роботу для чтения `noindex, nofollow`, но это не заменяет авторизацию. Публичные главные, заполненные категории/товары и legal-страницы не имеют общего запрета индексации. `.woff2`, robots.txt и sitemap.xml — технические ресурсы, не товарные страницы для sitemap.

## Checking and Submitting

Один существующий ресурс Search Console для `tamir.rs`, охватывающий оба пути, обслуживает SR и EN; отдельный домен/ресурс только ради EN не нужен. Отправьте `https://tamir.rs/sitemap.xml` в разделе «Файлы Sitemap». Robots отдельно отправлять не требуется. Стендовые адреса в Search Console не отправляются и не добавляются: см. раздел «Стенд закрыт от поисковиков».

```bash
curl -fsS https://tamir.rs/robots.txt
curl -fsS https://tamir.rs/sitemap.xml
curl -I https://tamir.rs/rs
curl -I https://tamir.rs/en
```

Для проблемного товара проверяйте **точный URL**, конечный HTTP-статус, HTML canonical/hreflang/robots, HTTP `X-Robots-Tag` и дату последнего обхода. Используйте проверку опубликованной страницы в Search Console. Старый отчёт не обновляется в момент деплоя; отправка не гарантирует индексацию.

Если sitemap недоступен или неполон, проверьте `/health` backend, публикацию, связь с каналом publishable key, переводы и логи frontend. Не подменяйте ошибку API пустым успешным sitemap.

## Staging Is Closed to Search Engines

Стенд (`test.tamir.rs`, `test-api.tamir.rs`) работает тем же кодом, что и прод, поэтому закрытие держится не на отдельном конфиге, а на имени хоста: всё, что не входит в allow-list публичных прод-адресов (`SEARCHABLE_HOSTS` в `frontend/src/lib/seo.ts`, `SEARCHABLE_API_HOSTS` в `backend/src/api/middlewares.ts`), получает `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` на каждом ответе — включая redirects витрины, 404 витрины и служебные маршруты backend вроде `/health`. Три ответа на стенде, которыми приложение не управляет, добирает правило Cloudflare («Зазоры, которые закрывает правило Cloudflare»). Локальные адреса разработки (`localhost`, `*.localhost`, IPv4-литералы по HTTP) закрытием не затрагиваются.

На закрытом хосте `robots.txt` намеренно остаётся разрешающим (`Allow: /`, без строки `Sitemap:`), а `sitemap.xml` отдаёт пустой `<urlset>` без обращений к API. Причина: Google снимает URL с индекса, только когда может прочитать `noindex` в ответе, — `Disallow: /` в robots.txt как раз помешал бы роботу этот ответ увидеть. Ужесточать robots.txt имеет смысл лишь после того, как стендовые URL исчезнут из индекса; до этого это закрепило бы их в выдаче.

Публичные прод-хосты входят в ту же allow-list, поэтому деплой на прод для самого прода незаметен: `X-Robots-Tag` на `tamir.rs` и `api.tamir.rs` не появляется.

### Verifying the Closure

Проверяются заголовки ответов, а не только тело:

```bash
bash scripts/seo-headers-check.sh          # стенд, прод, robots, sitemap, canonical
SEO_STRICT=1 bash scripts/seo-headers-check.sh   # зазоры (строки `gap`) считаются провалом
```

Норма для исправного стенда и незадетого прода — `PASS=21 FAIL=0 GAP=0` (9 ответов стенда, 6 ответов прода, canonical `www`, robots и sitemap). Измерено 9 ноября 2026 после включения правила Cloudflare и повторно после релиза `20261109T111552Z-a7382d607166` в 11:36 UTC — снова `PASS=21 FAIL=0 GAP=0`, из них 9 ответов стенда с заголовком и 6 прод-ответов без него, прод-`sitemap.xml` с 42 URL, стендовый — пустой.

Скрипт обращается к тем же публичным адресам, что и поисковый робот, секретов не требует, только GET. Отдельные `curl`-проверки:

```bash
curl -sSI https://test.tamir.rs/rs | grep -i x-robots-tag
curl -sSI https://test.tamir.rs/ | grep -i x-robots-tag
curl -sSI https://test-api.tamir.rs/health | grep -i x-robots-tag
curl -fsS https://test.tamir.rs/robots.txt
curl -fsS https://test.tamir.rs/sitemap.xml
```

На проде (`tamir.rs`, `api.tamir.rs`) заголовка `X-Robots-Tag` быть не должно — чекер проверяет и это, поэтому случайный `noindex` на прод-адресе даёт `FAIL`.

Один зазор на проде остался и закрыт не был, это решение за владельцем. `https://api.tamir.rs/app` отвечает `200` с HTML кабинета Medusa без `X-Robots-Tag`: хост входит в allow-list, а правило зоны стендовые адреса намеренно не накрывает. Замер 9 ноября 2026 показал, что в индексе Google таких адресов нет (`tamir.rs` в отчёте «Страницы» — только витрина), то есть это латентный зазор, а не активная утечка. Закрыть его можно либо правилом Cloudflare на путь `/app` для `api.tamir.rs`, либо `noindex` для служебных маршрутов Medusa на проде — оба варианта меняют прод-заголовки, поэтому без явного согласия не делаются. Тот же адрес на стенде (`https://test-api.tamir.rs/app`) закрывает правило зоны.

### Gaps Closed by the Cloudflare Rule (Closed on November 9, 2026)

Три ответа на стенде приложение не формирует, поэтому `X-Robots-Tag` в них не было:

| URL | Ответ | Причина |
| --- | --- | --- |
| `https://test-api.tamir.rs/app` | 200, HTML кабинета | Medusa раздаёт admin-статику раньше глобального middleware |
| `https://test-api.tamir.rs/store/products` | 400, JSON | `ensurePublishableApiKeyMiddleware` бросает ошибку до него |
| `https://youtrack.tamir.rs/*` | 200, HTML YouTrack | внешний трекер, кода которого в репозитории нет; хост в той же зоне Cloudflare |

Замена дефолтного `errorHandler` Medusa ради первых двух ответов трогает и прод, а YouTrack вообще не наш код, поэтому все три закрывает правило Cloudflare — Transform Rules → Transform Rule → Modify Response Header:

```
If: (http.host eq "test.tamir.rs" or http.host eq "test-api.tamir.rs" or http.host eq "youtrack.tamir.rs")
Then: Set header "X-Robots-Tag" = "noindex, nofollow, noarchive, nosnippet" (overwrite)
```

Правило действует после приложения и не меняет ни тело, ни статус ответа. Применено 9 ноября 2026 и проверено: `https://test-api.tamir.rs/app` отвечает 200 с заголовком, `https://test-api.tamir.rs/store/products` — 400 с заголовком, `https://youtrack.tamir.rs/login` — 200 с заголовком.

Координаты в Cloudflare (зона `tamir.rs`), чтобы не искать вслепую:

| | |
| --- | --- |
| Дашборд | Rules → Overview → тип `Modify Response Header` (`.../tamir.rs/rules/overview?type=http_response_headers_transform`) |
| Ruleset | `seo-noindex-staging`, id `7acf450c8daf42f4a34d012f5e96a77b`, phase `http_response_headers_transform` |
| Правило | id `2ffeeb55183f4f8aa40c73db45e49a08`, `enabled: true` |

Это entrypoint фазы, то есть единственные правила этой фазы в зоне; в API — `GET /zones/<zone>/rulesets/phases/http_response_headers_transform/entrypoint`. Правку вносить `PUT` на этот же entrypoint (повторный `POST` на `/rulesets` отдаёт `20217 exceeded maximum number of zone rulesets for phase`). В выражении только стендовые хосты — `tamir.rs`, `www.tamir.rs` и `api.tamir.rs` под это правило добавлять нельзя: оно снимало бы индексацию с настоящего магазина.

### Index Status per the Pages Report (November 9, 2026)

Свойство — доменное `sc-domain:tamir.rs`, оно охватывает и поддомены, включая `test.tamir.rs`. Проиндексировано 54 URL: `tamir.rs` — 44, `test.tamir.rs` — 9, `www.tamir.rs` — 1. Не проиндексировано 280, из них 47 — `noindex` (служебные страницы, закрытые самим приложением), 177 — 404 (прежние товарные адреса и `rozetka-*`-заглушки, [политика 404](#product-replacement-and-the-404-policy)), 31 — «Вариант страницы с тегом canonical», 10 — «Страница с переадресацией», 9 — «Просканирована, не включена», 4 — «Дубли с содержимым, отличной от canonical», 2 — закрыто robots.txt.

Стендовые URL в индексе (снимок до деплоя закрытия, обход ещё не показал `noindex`):

```
https://test.tamir.rs/
https://test.tamir.rs/cookies
https://test.tamir.rs/terms
https://test.tamir.rs/rs/catalog/kape
https://test.tamir.rs/rs/products/muska-zimska-kapa-sa-sivom-flis-podstavom
https://test.tamir.rs/en/products/men-s-khaki-winter-hat-with-fleece-lining
https://test.tamir.rs/en/products/dark-gray-knitted-hat-with-a-pompom
https://test.tamir.rs/en/products/men-s-winter-hat-in-gray-color
https://test.tamir.rs/en/products/black-winter-hat-for-men
```

9 ноября 2026 для `https://test.tamir.rs/` выполнена инспекция и отправлен запрос индексирования, чтобы Google быстрее принёс свежий ответ с `noindex`. Остальные стендовые URL дожимать не нужно — robot-crawl открыт, и при следующем обходе `noindex` сработает сам.

### Crawl Facts Are Visible in Cloudflare Analytics, Not in the Search Console Panel

Отчёт Search Console догоняет недели, поэтому подтверждение берут из аналитики самой зоны: GraphQL дашборда `POST https://dash.cloudflare.com/api/v4/graphql` (не `api.cloudflare.com` — тот блокируется CORS из страницы дашборда), датасеты `httpRequestsAdaptive` и `httpRequestsAdaptiveGroups` у `zone`. `firewallEventsAdaptive` для этого не годится: на стендовых хостах событий WAF нет, запрос всегда пустой.

```graphql
query {
  viewer { zones(filter: { zoneTag: "<zone id>" }) {
    httpRequestsAdaptive(filter: {
      datetime_geq: "2026-11-09T09:27:00Z", datetime_lt: "2026-11-09T12:00:00Z",
      clientRequestHTTPHost_in: ["test.tamir.rs", "test-api.tamir.rs", "youtrack.tamir.rs"],
      verifiedBotCategory_in: ["Search Engine Crawler"]
    }, limit: 30) { datetime clientRequestHTTPHost clientRequestPath edgeResponseStatus userAgent }
  } }
}
```

Время задают только парой `datetime_geq`/`datetime_lt` внутри `filter`, фильтры плоские (`clientRequestHTTPHost_in`, `userAgent_like`), у датасета нет `edges`/`node` — это плоский список объектов. Поля `botScore` и `payPerCrawlStatus` этой зоне недоступны (`authz`).

Снимок 9 ноября 2026 (время UTC). Строки по витрине — уже после релиза `20261109T092752Z-ce092c81b41b`, который поставил `noindex` на приложение стенда; строка YouTrack — за 8 ноября, до правила в Cloudflare:

| Время | Хост | Путь | Код | Обходчик |
| --- | --- | --- | --- | --- |
| 09:40:17, 09:46:43, 09:58:04 | `test.tamir.rs` | `/robots.txt` | 200 | Googlebot/2.1 |
| 09:46:45 | `test-api.tamir.rs` | `/robots.txt` | 200 | Googlebot/2.1 |
| 10:08:54 | `test.tamir.rs` | `/en` | 200 | Googlebot/2.1 |
| 10:08:56 | `test.tamir.rs` | `/rs` | 200 | Googlebot/2.1 + Google Smartphone (Nexus) |
| 8 нояб. 15:45:10 | `youtrack.tamir.rs` | `/robots.txt` | 200 | YandexBot/3.0 |

Группировка за 6–9 ноября по той же зоне: Googlebot сделал 28 запросов `test.tamir.rs/robots.txt`, обошёл `/rs`, `/en`, `/rs/catalog`, `/cookies`, `/terms`, товарные страницы и статические чанки; `Googlebot-Image/1.0` сделал 68 запросов к `test-api.tamir.rs/static/rozetka-*.jpg` (больше сорока разных файлов) — то есть стендовые файлы уже попадали в поиск по картинкам, и заголовок нужен в том числе API-хосту. Отдельный обход `youtrack.tamir.rs` (YandexBot) — то самое основание добавить этот хост в правило Cloudflare.

Заголовок `X-Robots-Tag: noindex` в этих ответах ставили два слоя: приложение стенда — с релиза 09:27 UTC, правило зоны — с 10:16 UTC для `test.tamir.rs`/`test-api.tamir.rs` и с 10:23 UTC для `youtrack.tamir.rs` (версии ruleset видно через `GET /zones/<zone>/rulesets/<id>/versions`: 10:16:51, 10:17:29, 10:23:08). Поэтому обход `youtrack.tamir.rs` 8 ноября заголовка ещё не получал — это и стало основанием добавить хост в правило. По остальным строкам вывод такой: обход с `noindex` состоялся, осталась только перестройка индекса, и повторять запросы индексирования бессмысленно. Сама панель инспекции `https://test.tamir.rs/` в 10:35 UTC показывала старую запись — «URL есть в индексе Google», «Эта страница проиндексирована»; это ожидаемо, индекс перестраивается днями. Тем же запросом с `userAgent_like: "%Googlebot%"` удобно смотреть прод: видно, какие товарные адреса Google обходит и получает по ним `404`.

После финального деплоя те же окна посчитали по группировке, чтобы не перечитывать весь лог (`httpRequestsAdaptiveGroups` — это группировка, поэтому `dimensions` пишется selection-set'ом, а не аргументом; `orderBy` у датасета нет):

```graphql
query {
  viewer { zones(filter: { zoneTag: "<zone id>" }) {
    httpRequestsAdaptiveGroups(limit: 1, filter: {
      datetime_geq: "2026-11-09T10:16:51Z", datetime_lt: "2026-11-09T23:59:59Z",
      clientRequestHTTPHost_in: ["test.tamir.rs", "test-api.tamir.rs", "youtrack.tamir.rs"],
      verifiedBotCategory_in: ["Search Engine Crawler"]
    }) { count } }
  }
}
```

Значение `verifiedBotCategory` для Googlebot — `Search Engine Crawler` (не `Google`), `"Webhooks"` и `"Security"` — это не краулеры. Замеры в 11:47 UTC: 39 обращений краулеров к стендовым хостам за 00:00–09:00 UTC, 19 за 09:00–10:16 UTC (все — уже с `noindex` от приложения, релиз 09:27), и **0 за время после 10:16 UTC**, то есть после правила зоны и после релиза `a7382d6` Googlebot к стенду ещё не приходил. Вывод: свежий ответ с `noindex` Google ещё не приносил, следующий срез отчёта «Страницы» и инспекции имеет смысл снимать не раньше, чем появится новый обход, — запрос индексирования для `https://test.tamir.rs/` отправлен и его достаточно.

Порядок снятия: дождаться обхода, который увидит `noindex` (crawl-то открыт), затем «Удаления → Устаревший контент» для конкретных URL, после чего удалить отдельное свойство `test.tamir.rs` из Search Console и лишь тогда ужесточать его `robots.txt`. Подтверждение, что пошёл нужный обход: инспекция `https://test.tamir.rs/` показывает `308` и «Индексирование страницы запрещено тегом `noindex`» вместо старой версии страницы. Отчёт обновляется с задержкой; массовые запросы индексирования не ускоряют снятие.

### Host Duplicates

`www.tamir.rs` входит в `SEARCHABLE_HOSTS` намеренно: он закрыт не `noindex`, а canonical — витрина строит canonical из закреплённого `PUBLIC_SITE_ORIGIN` (`https://tamir.rs`) в `frontend/src/lib/seo.ts`, а не из `NEXT_PUBLIC_SITE_URL`, поэтому `https://www.tamir.rs/rs` отдаёт `<link rel="canonical" href="https://tamir.rs/rs"/>` и Google склеивает дубли без исключения страницы. В индексе сейчас один такой адрес: `https://www.tamir.rs/en/products/men-s-fine-knit-scarf-gray`. Измерено 9 ноября: и на главной, и на глубокой странице `www.tamir.rs` canonical уже ссылается на apex, поэтому принудительный `301 www → apex` — гигиена, а не условие закрытия. Применён 19 ноября 2026 правилом на границе Cloudflare — см. раздел «WWW to Apex Consolidation at the Cloudflare Edge (Applied on November 19, 2026)».

`tamir.ua` и `www.tamir.ua` в allow-list были по ошибке: это внешний магазин — источник фида Rozetka, к нашим адресам отношения не имеет. Их убрали из `SEARCHABLE_HOSTS`, и ответ витрины, к которому обратились по чужому `Host`, получает `noindex` как любой не-прод-хост. На импорт это не влияет: разрешение `tamir.ua` живёт в отдельной проверке источника фида (`backend/src/utils/rozetka-preview.ts`) и в `images.remotePatterns` вместе с CSP — там эти домены остаются.

Отдельный долг — 177 URL группы 404: прежние слаги переименованных товаров и `rozetka-*`-заглушки, а также обходимость адресов с `?page=` и `?v_id=`. Товарные перенаправления отключены решением владельца, поэтому вопрос о 301 для этих адресов остаётся за владельцем.

Что про пагинацию и canonical каталога известно по замеру 9 ноября 2026 (проверен весь прод-`sitemap.xml` — 42 `<loc>`, из них с `?` ни одного): `https://tamir.rs/rs/catalog` отвечает `200` с canonical `https://tamir.rs/rs`, карточка категории `https://tamir.rs/rs/catalog/kape` — `200` со своим canonical, а `https://tamir.rs/rs/catalog?page=2` и `https://tamir.rs/rs/catalog/kape?page=2` — `404` с `<meta name="robots" content="noindex">`. То есть карта сайта пагинацию не публикует, а адреса за пределом текущего числа товаров закрыты тегом, и canonical главной страницы каталога (`/rs`) корректен: страницы «все товары» как отдельного URL в карте нет и быть не должно. Обход прода по всем 42 адресам карты (`200`, self-canonical, `robots: index, follow`) дал `non-ok-urls=0`, так что закрытие стенда на индексность прода не повлияло.

Ещё одна проверка, которая оказалась пустой: `https://www.test.tamir.rs` публично не резолвится — DNS-записи нет, `curl` отдаёт `000`. Стендовый поддомен-двойник закрыт самим отсутствием маршрута туннеля, а не заголовком. Если такая запись когда-нибудь появится, закрывать её отдельным правилом не придётся: `www.test.tamir.rs` не входит в `SEARCHABLE_HOSTS`, поэтому ответ сразу получит `noindex` — ровно так же, как `test.tamir.rs` и `test-api.tamir.rs` в тесте `only public production hosts may be indexed` (`frontend/tests/seo.test.mjs`).

### WWW to Apex Consolidation at the Cloudflare Edge (Applied on November 19, 2026)

`https://www.tamir.rs/...` отвечает `301` на тот же путь apex — это правило зоны Cloudflare, вне репозитория. Зона пересоздана 05.11.2026, поэтому её текущий id отличается от упоминавшихся в старых разделах этого файла.

| | |
| --- | --- |
| Ruleset | `www-to-apex`, id `da84fe4a283949ad8c0202ce84baa816`, phase `http_request_dynamic_redirect` |
| Правило | id `054eee3579604521b7998e7799ef537c`, ref `www-to-apex-1`, `301`, target `concat("https://tamir.rs", http.request.uri.path)`, `preserve_query_string: true` |
| Условие | `http.host eq "www.tamir.rs" and not starts_with(http.request.uri.path, "/api")` |

Исключение `/api` осознанное: `scripts/check-chat-origin.mjs` и активация прод-деплоя обращаются к `www.tamir.rs/api/chat/config`, а кросс-хостовый 301 сломал бы этот вызов. Проверено 19 ноября: `https://www.tamir.rs/rs/catalog` отвечает 301 на apex с сохранением query, `https://www.tamir.rs/api/health` не переадресуется. Для Search Console: единственный проиндексированный www-адрес со временем склеится с apex; `SEARCHABLE_HOSTS` сохраняет `www.tamir.rs` — это безвредно, canonical уже указывал на apex.

### Root Redirects Are Expected in the Pages Report (November 19, 2026)

Записи «Страница с переадресацией» для `https://tamir.rs/`, `http://tamir.rs/` и `https://www.tamir.rs/` ожидаемы и остаются: корень apex по дизайну отвечает `308` на `https://tamir.rs/rs` (`frontend/src/proxy.ts`), а `http://` добирает апгрейд на `https://` в Cloudflare. Эти три строки — не дефект, «чинить» их удалением языкового редиректа нельзя.

### Crawled – Currently Not Indexed (Closed on November 19, 2026)

Замер 19.11.2026: у `/en/catalog/buffs` и `/rs/catalog/pojacanja` не было вводного текста вообще (`H1 Buffovi` / `H1 Buffs`), цветовые двойники `crna-kapa-buff-balaklava`, `muski-crni-buff-sa-flisom`, `siva-kapa-buff-balaklava`, `siva-prelazna-kapa` имели почти одинаковые шаблонные спецификации, у `muski-crni-buff-sa-flisom` не было meta description. Исправление — в одном PR:

- Ручной уникальный текст sr-latin и EN в JSON репозитория: `backend/src/scripts/data/seo-twins-2026-11.json` (7 товаров) и `seo-categories-2026-11.json` (1 категория).
- Применяют `backend/src/scripts/set-product-seo.ts` и `set-category-seo.ts`: по умолчанию dry run, запись только с `SEO_APPLY=true`; `SEO_DATA_FILE` разрешается относительно cwd backend.
- Оба ставят записи `metadata.seo_locked = true`: `normalize-rozetka-products.ts` пропускает такую сущность, `prepare-english-store.ts` не переводит её машинно — Google Translate и нормализатор Rozetka больше не перезапишут ручной текст. Запись с `"force": true` применяет текст репозитория даже к закреплённой строке; закреплённая строка без `force` пропускается.
- `/rs/catalog/pojacanja` и `/en/catalog/buffs` — одна запись `product_category` с локализованными адресами (`category_handles`: sr `pojacanja`, en `buffs`, базовый handle `buffovi`), поэтому одна запись данных покрывает оба языка.
- Витрина: `frontend/src/app/[countryCode]/catalog/page.tsx` выводит описание категории заметно (`.catalog-seo-intro`) и генерирует JSON-LD `CollectionPage` и `BreadcrumbList`; meta description строится из того же описания (`frontend/src/lib/seo/catalog.ts`, обрезка по границе слова, не более 320 символов). У товаров meta description и видимый текст уже брались из описания, изменений страница товара не потребовала.
- Адреса заморожены: скрипты закрепляют `metadata.en_handle` перед `syncProductUrl` и `metadata.category_handles` перед `syncCategoryLocalization`, затем проверяют результат; при смещении возвращают значение и пишут ошибку — правка отображаемого имени не должна двигать проиндексированный URL.
- `scripts/deploy-vps.sh` запускает оба скрипта с `SEO_APPLY=true` после активации и до `prepare-english-store.ts`, чтобы блокировка появилась раньше машинного переводчика; шаг идемпотентен. `scripts/seo-headers-check.sh` дополнительно проверяет на проде 301 www→apex, что `/api` не переадресуется, новые маркеры страниц (`catalog-seo-intro`, `BreadcrumbList`, `CollectionPage`, маркеры текста двойников) и что каждый `ListItem` в разметке каталога имеет `item` и `name`.

Дальше — только ручные действия в интерфейсе Search Console: «Проверка URL» → «Запросить индексирование» для каждого отмеченного URL по одному, начиная с `siva-prelazna-kapa`, затем «Проверить исправление». Исправления в Search Console не мгновенны, а доступа к API Search Console в этом проекте нет.

### Отсутствует поле "item" (в itemListElement) (Closed on November 24, 2026)

Search Console показывал ошибку структурированных данных на `https://tamir.rs/rs/catalog/pojacanja`. Причина в разметке из PR того же 19.11: `categoryJsonLd` строил `itemListElement` с ключом `url`, а Google в `ListItem` (и в `ItemList`, и в `BreadcrumbList`) читает `item` и ещё требует `name`. Ключ `url` в `ListItem` не входит в схему, поэтому Google не видел ни `item`, ни `name` — страница падала в ошибку на всех адресах каталога с товарами. Исправление в `frontend/src/lib/seo/catalog.ts`: каждый элемент `ItemList` и все три элемента `BreadcrumbList` публикуют `item` и `name` (для товара `name` — то же локализованное название, что и в ссылке на странице, с fallback на handle); ключ `url` из `ListItem` убран. Тест `frontend/tests/seo.test.mjs` теперь проверяет сам инвариант: у каждого `ListItem` есть `item`, `name` и `position` и нет `url`. Регрессия была бы неминуемой, потому что прежний тест закреплял неверный ключ: он сверял адреса в `itemListElement[].url`, то есть тест проходил ровно на битой разметке.

Живая проверка добавлена в `scripts/seo-headers-check.sh`: для `https://tamir.rs/rs/catalog/pojacanja` разбирается JSON-LD и проверяется, что каждый `itemListElement` имеет `item` и `name` и не имеет `url`. Скрипт запускается деплоем после активации релиза, поэтому битая разметка больше не остаётся незамеченной до отчёта Google.

Обновление сервера: [DEPLOY.md](../DEPLOY.md). Структурированные данные и подтверждённые ограничения контента: [PRODUCT-SEO.md](PRODUCT-SEO.md).

## Updating Internal Links — October 12, 2026

Меню «Все товары», футер, ссылки возврата и сброса ведут на `/rs` / `/en`, совпадая с canonical первой страницы. Генератор пагинации возвращает на эту же главную при выборе первой страницы без фильтров и сортировки. Последующие страницы сохраняют `/catalog?page=N`, категории — собственные адреса. Старый `/catalog` остаётся доступным с canonical главной. Страница пагинации за пределами текущего числа товаров возвращает 404, а не пустой индексируемый 200; сбой backend не считается доказательством удаления страницы.

Обычная карточка ведёт на чистый адрес товара, если выбран его стандартный вариант. Явный выбор цвета или вариант, подходящий фильтру, сохраняет `v_id`, когда без него открылась бы другая вариация. В JSON-LD товара с единственным вариантом Offer URL совпадает с чистым адресом; у нескольких вариантов остаются конкретные selectable URL. Canonical всех вариантов по-прежнему указывает на товар. Цель — согласованные ссылки, а не принудительная индексация каждого параметра.

## Product Replacement and the 404 Policy

| Ситуация | Действие |
| --- | --- |
| Тот же товар: меняются фото, цена, описание или перевод | Редактируйте существующую карточку, сохраняйте ID и URL |
| Товар временно закончился | Оставьте полезную опубликованную карточку с честным нулевым остатком; не удаляйте URL только из-за отсутствия на складе |
| Та же карточка получает новый адрес | По политике владельца старый товарный URL возвращает 404. EN-виджет сохраняет историю резерва адресов, но resolver её не обслуживает |
| Старый товар удалён, затем импортирован снова | Это новая карточка. Старые отличающиеся адреса возвращают 404, даже при совпадении модели поставщика |
| Товар удалён окончательно, подходящей замены нет | Корректный 404/410 допустим; уберите старую карточку из внутренних ссылок/sitemap, не перенаправляйте все ошибки на главную |

Не превращайте старую карточку шарфа в несвязанную карточку другого товара ради сохранения индексации: это также смешивает отзывы и товарную историю. Редактирование перевода, импорт и изменение URL — разные операции. Товарные перенаправления отключены по решению владельца. Не редактируйте служебные URL-таблицы произвольным SQL.

### Re-Import after Deletion

Повторно импортированный товар считается новой карточкой. Resolver не ищет замену в soft-deleted товарах, не читает `rozetka_legacy_handle` и не обслуживает строки `tamir_product_url` с `is_current=false`. Он нужен только для текущего английского адреса опубликованного неудалённого товара; доступность каналу затем проверяет Store API.

Витрина принимает только текущий handle выбранного языка. Старые/чужие языковые адреса дают 404 с noindex, в том числе с `v_id`; перенаправления на другой товар или главную нет. Сбой API не маскируется под удаление. Переключатель языка использует актуальные SR/EN-ссылки.

Sitemap и внутренние ссылки строятся из текущих доступных товаров, без исторических URL. После удаления и импорта вручную редактировать sitemap не нужно. Если нынешний товар использует точно тот же URL, что прежний, этот действующий URL остаётся 200: один адрес нельзя одновременно обслуживать и считать удалённым. Текущие адреса специально не переименовываются.

Удаление старых публичных адресов не требует физического удаления истории заказов, отзывов или soft-deleted строк. Старые адреса постепенно исключаются из поиска после повторного обхода; записи 404 могут оставаться в Search Console и не означают поломку текущих карточек.

Строки «Страница с переадресацией» и «Вариант страницы с тегом canonical» для ожидаемых старых/параметрических адресов не требуют удаления защиты от дублей. Проверка исправления может не пройти, пока URL намеренно остаётся redirect/alternate; контролируйте индексацию конечной основной страницы. Robots, sitemap, favicon и шрифты не обязаны появляться в поисковой выдаче как страницы магазина. Отправка sitemap и запрос индексирования не дают гарантированного срока или включения в индекс.

Официальные пояснения Google: [отчёт об индексировании](https://support.google.com/webmasters/answer/7440203), [адреса интернет-магазина](https://developers.google.com/search/docs/specialty/ecommerce/designing-a-url-structure-for-ecommerce-sites), [удалённые и перемещённые страницы](https://developers.google.com/search/docs/crawling-indexing/troubleshoot-crawling-errors).
