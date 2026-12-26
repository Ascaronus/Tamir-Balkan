# TAMIR Documentation

[Start Here](#start-here) · [Troubleshooting](#troubleshooting) · [Task Directory](#task-directory) · [Diagrams](#diagrams) · [Running and Operations](#running-and-operations) · [Working with the Catalog](#working-with-the-catalog) · [Customer Scenarios](#customer-scenarios)

## Start Here

| Роль | Что прочитать сначала | Как применить |
| --- | --- | --- |
| Новый участник | [Магазин в схемах](ARCHITECTURE.md) | Проследить [один заказ](ARCHITECTURE.md#order-lifecycle) от формы до уведомлений |
| Тестировщик | [Ручное тестирование](QA-PLAYBOOK.md) | Выбрать риски и сравнить с [матрицей CI](TESTING.md#current-ci-matrix) |
| Менеджер магазина | [Каталог](#working-with-the-catalog) и [доступы](CUSTOMER-ADMIN-ACCESS.md) | Проверить опубликованный товар и [фид](PRODUCT-FEEDS.md) |
| Разработчик | [Точки входа и данные](ARCHITECTURE.md#request-paths) | Найти [файл](FILE-INDEX.md), метод и связанные тесты |
| Ответственный за выпуск | [Различия сред](ARCHITECTURE.md#deployment-boundaries) | Пройти [проверку релиза](RELEASE-CHECKLIST.md) |

## Troubleshooting

| Симптом | Что сравнить в первую очередь | Куда перейти |
| --- | --- | --- |
| В шапке и корзине разное количество | Выбранный вариант и владельца корзины до и после входа | [Предпросмотр](CART-PREVIEW.md#input-methods) и [восстановление](CUSTOMER-CART.md) |
| Остаток есть, оформить нельзя | Доступное количество и страну доставки | [Остатки](STOCK-FEEDBACK.md) и [доставка](PRODUCT-DELIVERY.md) |
| После смены языка открывается другая страница | ID товара и адрес в каждой локали | [Локализация](LOCALIZATION.md) и [SEO товара](PRODUCT-SEO.md) |
| Письмо не пришло | Вид сообщения и среду отправки | [Регистрация](REGISTRATION.md#customer-journey) и [почта](EMAIL.md) |
| В панели изменения видны, на сайте ещё нет | Черновик и опубликованную версию | [Публикация баннеров](HOMEPAGE-BANNERS.md#draft-and-publication) |
| Требование расходится с реализацией | Сценарий OpenSpec и сборку, на которой он воспроизведён | [Спецификации](../openspec/specs/) и [форма отчёта](QA-PLAYBOOK.md#defect-report) |

## Task Directory

| Задача | Основной документ | Проверка |
| --- | --- | --- |
| Развернуть проект | [Локальная установка](../README.md#local-setup), [окружение](ENVIRONMENT.md) | [Тесты и их границы](TESTING.md) |
| Найти реализацию | [Указатель файлов](FILE-INDEX.md) | [Маршруты и методы](HTTP-ROUTES.md) |
| Найти источник данных | [Карта PostgreSQL и состояния витрины](DATA-MAP.md) | [Скрипты обслуживания](../backend/src/scripts/README.md) |
| Проверить заказ от корзины до уведомления | [Оформление и подтверждение](CHECKOUT.md) | [Обработчики событий](../backend/src/subscribers/README.md), [очереди](../backend/src/jobs/README.md) |
| Изменить заголовок товара | [Метаданные](PRODUCT-SEO.md) | [SEO в Codex](seo/README.md), [Search Console](GOOGLE-SEARCH-CONSOLE.md) |
| Выбрать SHA для продакшена | [Чек-лист релиза](RELEASE-CHECKLIST.md) | [Стенд](STAGING.md), [восстановление](../DEPLOY.md#errors-and-rollback) |

[Границы проверки и обновление документации](MAINTENANCE.md)


## Diagrams

- [Общая архитектура](ARCHITECTURE.md#system-context) и [путь запроса](ARCHITECTURE.md#request-paths).
- [Оформление покупки](ARCHITECTURE.md#order-lifecycle) и [связи файлов](CHECKOUT.md#implementation-map).
- [Очередь Telegram](TAMIR-CHAT.md#order-delivery-states) и [публикация XML](PRODUCT-FEEDS.md#publication-flow).
- [Разбор сбоя](QA-PLAYBOOK.md#failure-triage) и [путь релиза](ARCHITECTURE.md#deployment-boundaries).
- [Регистрация](REGISTRATION.md#customer-journey) и [корзина после входа](CUSTOMER-CART.md#restore-after-sign-in).
- [Черновик и публикация баннера](HOMEPAGE-BANNERS.md#draft-and-publication) и [прерванная покупка](ARCHITECTURE.md#failure-boundaries).

## Running and Operations

- [Товарные фиды Сербии](PRODUCT-FEEDS.md) — Medusa, публикация XML, настройка и откат.

- [План отказа от Docker](DOCKER-EXIT-PLAN.md) — перенос PostgreSQL и Redis в системные службы VPS; план, ещё не выполнен.

- [Переменные окружения](ENVIRONMENT.md) — что хранится на backend/frontend, локальный запуск и обновление конфигурации.
- [Хранение секретов вне Git](SECRETS.md) — локальные файлы, резервная копия владельца, подготовка VPS и замена опубликованных значений.
- [Деплой](../DEPLOY.md) — GitHub Actions, VPS, релизы, резервные копии и диагностика.
- [Стенд test.tamir.rs / test-api.tamir.rs](STAGING.md) — сборка из `main`, туннель Cloudflare, анонимизированный дамп, проверка писем через Mailpit и откат релиза по старому SHA.
- [Тестирование](TESTING.md) — команды и границы проверок.
- [Правила тестирования](TESTING-RULES.md) — обязательные правила для инженеров и AI-агентов.
- [Frontend](../frontend/README.md) и [Backend](../backend/README.md) — устройство приложений.
- [История исправлений](../REPAIR-NOTES.md) — завершённые этапы, а не текущая инструкция деплоя.


- [Доступ покупателя к Medusa Admin](CUSTOMER-ADMIN-ACCESS.md) — назначение, привязка к сотруднику и отзыв.

## Working with the Catalog

- [Импорт через админку](ROZETKA-ADMIN-IMPORT.md).
- [Режимы CLI-импорта](IMPORT-MODES.md).
- [Переводы и адреса товаров/категорий/опций](LOCALIZATION.md).
- [Выбор языка и маршруты](BROWSER-LANGUAGE.md).
- [API каталога и фильтры](CATALOG-API.md).
- [Дробные значения в админке](ADMIN-DECIMALS.md).
- [Отзывы и CAPTCHA](REVIEWS.md).
- [Карусель баннеров на главной](HOMEPAGE-BANNERS.md) — публикация, порядок, варианты для десктопа и мобильных.

## Customer Scenarios

- [Оформление и подтверждение](CHECKOUT.md) — расчёт доставки, создание заказа, сверка номера и уведомлений.
- [Корзина и заказ по файлам](CHECKOUT.md#implementation-map) — схема зависимостей формы.

- [TAMIR Chat: архитектура, API, Telegram, переводы и админка](TAMIR-CHAT.md).

- [Регистрация](REGISTRATION.md).
- [Восстановление аккаунта и гостевое оформление](ACCOUNT-RECOVERY.md).
- [Корзина аккаунта](CUSTOMER-CART.md) — возврат сохранённых позиций после входа без приватного ID корзины в браузере.
- [Предпросмотр корзины по наведению](CART-PREVIEW.md).
- [Избранное](WISHLIST.md) — серверное хранение, счётчик в шапке, поведение гостя.
- [Остатки в карточке и корзине](STOCK-FEEDBACK.md).
- [Стоимость доставки в карточке товара](PRODUCT-DELIVERY.md).
- [SMTP и письма](EMAIL.md).
- [Условия, конфиденциальность и cookies](LEGAL-AND-COOKIES.md).
- [Контакты в общей шапке (TB-75) — телефон, мессенджеры, адаптивность и проверка](SUPPORT-CONTACTS.md).

## SEO and Interface

- [Адреса и структурированные данные товаров](PRODUCT-SEO.md).
- [Sitemap, robots и Google Search Console](GOOGLE-SEARCH-CONSOLE.md) — в том числе закрытие стенда от индексации.
- [Аудит Search Console: 10 ноября 2026](SEO-AUDIT-2026-11-10.md).
- [HTTP-аудит ссылок Search Console: 12 октября 2026](SEO-AUDIT-2026-10-12.md).
- [Аудит кода и CI/CD: 23 октября 2026](CODE-AUDIT-2026-10-23.md) — рабочий список исправлений.
- [TAMIR Chat: production-аудит, ноябрь 2026](TAMIR-CHAT-AUDIT-2026-11.md) — сверка кода, стенда и планов чата.
- [Редизайн: история релиза](FRONTEND-REDESIGN.md).
- [Адаптивная витрина и текущая галерея](RESPONSIVE-V2.md).
- [Соответствие витрины макетам Figma](FIGMA-ALIGNMENT.md).

## Archived Documents

Для проверки текущей версии начните с кода и действующей спецификации. Датированные отчёты показывают состояние на момент наблюдения.

- [Аудит существующих тестов: 26 октября 2026](02_EXISTING_TESTS_AUDIT.md) — зафиксированный аудит; не рабочий документ и не источник правил (правило 6 раздела 1 в TESTING-RULES.md).

## Documentation Style

- Заголовки (`#`, `##`, `###`, `####` и глубже) всех Markdown-документов репозитория — на английском;
  текст (абзацы, списки, таблицы, цитаты) — на русском. Это касается `docs/**`, `openspec/**`
  (включая `openspec/changes/archive/`) и датированных отчётов.
- Не переводить: блоки кода и inline-код, команды, имена файлов, URL, числа и фактические значения
  в таблицах. При переименовании заголовка обновляйте ссылки на соответствующий раздел.
- Исключения: `.opencode/commands/opsx-*.md`, `.opencode/skills/openspec-*/SKILL.md`,
  `frontend/AGENTS.md` и `frontend/CLAUDE.md` — их потребляет инструмент OpenSpec/OpenCode.
- Заголовки коммитов и pull request — на английском (формат conventional commits), тело — на русском.
- Датированные отчёты (`SEO-AUDIT-…`, `CODE-AUDIT-…`, `TAMIR-CHAT-AUDIT-…`) — снимок на дату проверки;
  они не обновляются молча и не заменяют описание поведения.
- Для принятых изменений проверяйте соответствие кода и спецификации. Поведение функций описывается в `docs/` и в спек-файлах; для уже принятого поведения источник истины —
  `openspec/specs/`, активные изменения — в `openspec/changes/`, завершённые — в `openspec/changes/archive/`.

## Where to Keep Information

Поведение подтверждается кодом, команды — `package.json` и workflow-файлами. При изменении маршрутов обновляйте BROWSER-LANGUAGE и SEO; импорта — ROZETKA-ADMIN-IMPORT и IMPORT-MODES; окружения/деплоя — ENVIRONMENT и DEPLOY; окружения стенда — STAGING. Датированные результаты старых проверок не являются доказательством проверки новой версии. Пароли и реальные ключи в документацию не добавляются.
