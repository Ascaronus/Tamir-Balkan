# TAMIR Maintenance Scripts

## Assess the impact

До запуска установите рабочий каталог, адрес базы и режим записи. У каждой команды свой контракт. Пустое значение флага не гарантирует безопасный предпросмотр.

| Операция | До запуска | После запуска |
| --- | --- | --- |
| Подготовка схемы | Сверить версию кода, совместимость и копию данных | Проверить результат обоих шагов подготовки |
| Изменение SKU | Сначала просмотреть кандидатов и конфликты | Сверить товар, вариант и привязку к складу |
| Импорт | Уточнить полноту источника и целевой склад | Сравнить выбранные SKU, цены и остатки |
| Тестовое письмо | Проверить, что выбран Mailpit стенда | Найти письмо по времени и тестовому адресу |

Рабочий каталог — `backend/` соответствующего окружения/релиза. Обычный формат запуска: `npx medusa exec ./src/scripts/<file>.ts`. Он загружает конфигурацию приложения и может менять реальную БД; сам по себе `exec` не означает dry run.

## Supported Operations

| Файл | Действие / условия |
| --- | --- |
| [fix-rozetka-sku.ts](fix-rozetka-sku.ts) | Пересчёт SKU импортированных вариантов. По умолчанию предпросмотр. Запись включает ROZETKA_SKU_FIX_APPLY=true. Проверить источник, конфликты и связь со складом. |
| [normalize-shipping-names.ts](normalize-shipping-names.ts) | Сразу обрезает крайние пробелы у непустых названий неудалённых способов доставки. Изменяет БД. |
| [set-category-seo.ts](set-category-seo.ts) и [set-product-seo.ts](set-product-seo.ts) | Тексты Medusa из SEO_DATA_FILE. Запись при SEO_APPLY=true. Различайте их и [редактуру метаданных витрины](../../../docs/PRODUCT-SEO.md). |
| [staging-mail-check.ts](staging-mail-check.ts) | Контрольное письмо через тестовый SMTP и проверка поступления в Mailpit. Только для настроенного стенда. |
| [seed-qa-reviews.ts](seed-qa-reviews.ts) | Подготовка опубликованных QA-отзывов для тестов стенда. Записывает данные. Не запускать на рабочей БД. |
| `add-store-locales.ts` | Создаёт отсутствующие Translation locales и объединяет локали магазина; по умолчанию `en,sr,sr-RS`, переопределение `STORE_LOCALE_CODES`; npm script `store-locales` |
| `setup-reviews.ts` | Повторяемое создание TAMIR Chat/settings/secrets/outbox, review/vote/audit/rate, registration-code, password-reset и product-URL таблиц/indexes в транзакции |
| `setup-decimal-attributes.ts` | Расширение размеров/веса variant/inventory до double precision; сохраняет данные, не откатывает тип к integer |
| `check-email.ts` | Проверка SMTP-соединения/авторизации, без отправки письма |
| `import-rozetka-xml.ts` | Пакетный XML-импорт; цены, остатки и товары изменяются. [Режимы](../../../docs/IMPORT-MODES.md) |
| `normalize-rozetka-products.ts` | Нормализация завершённых старых admin-импортов: базовый SR-текст и читаемый URL, сохранение исходного текста/старого alias. По умолчанию dry run; запись только при `ROZETKA_NORMALIZE_APPLY=true` |
| `prepare-english-store.ts` | Запись недостающих переводов категорий/EN-товаров/опций и синхронизация URL; может вызвать Google и исправить EN-текст с кириллицей; dry run нет |

`setup-reviews.ts` сохранил историческое название, но требуется также для регистрации, восстановления и локализованных URL. Это не замена `medusa db:migrate` для штатной схемы Medusa.

Пример **просмотра** плана нормализации без записи:

```bash
ROZETKA_NORMALIZE_APPLY=false npx medusa exec ./src/scripts/normalize-rozetka-products.ts
```

Перед записью проверьте резервную копию и результат dry run. Не запускайте нормализацию, импорт и deploy параллельно. Текущий deploy выполняет setup и SMTP check до активации, а normalize/apply и prepare-English — после неё; [порядок и откат](../../../DEPLOY.md).

## Schema ownership

[setup-reviews.ts](setup-reviews.ts) выполняет собственные операции в транзакции с advisory lock. Кроме отзывов здесь создаются структуры для баннеров, чата, избранного, сотрудников, заказов Telegram, фида, корзины, URL товаров, регистрации, восстановления пароля и ограничений входа. Для десятичных атрибутов есть отдельный [скрипт](setup-decimal-attributes.ts). Оба шага дополняют штатные миграции Medusa.

## Demo and Initial Setup

| Файл | Ограничение |
| --- | --- |
| `seed.ts` | Демо-магазин/товары/настройки; `npm run seed:dev`. УДАЛЯЕТ данные магазина; в production отказывается без `TAMIR_ALLOW_SEED=1`. Только отдельная учебная база, не регулярное обновление production |
| `add-balkan-regions.ts` | Создание предопределённых регионов; сначала изучите валюты и существующие настройки, не добавляйте новые рынки для EN-версии Сербии |
| `add-rsd-prices-to-variants.ts` | Демо-массовая установка RSD-цены **1200** вариантам первых 500 товаров; не применять как конвертацию рабочих цен |

[Окружение](../../../docs/ENVIRONMENT.md) · [Тесты](../../../docs/TESTING.md) · [Локализация](../../../docs/LOCALIZATION.md).
