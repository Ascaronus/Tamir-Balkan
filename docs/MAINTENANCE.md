# Documentation Maintenance

## Scope

Основа проверки — [main после PR #164](https://github.com/Ascaronus/Tamir-Balkan/commit/46bb5a38c9b567126e2f76fce624f6ae436947c0), 24 декабря 2026. [Указатель](FILE-INDEX.md) фиксирует файлы исходного снимка. Состав действующего релиза определяйте по [истории Deploy TAMIR](RELEASE-CHECKLIST.md).

| Проверка | Объём и границы |
| --- | --- |
| Дерево Git | Для 711 файлов сверены пути и идентификаторы содержимого с деревом коммита. 704 файла прочитаны как UTF-8. Семь двоичных ресурсов учтены по пути, типу и идентификатору. |
| Код | 438 файлов TypeScript, TSX и JavaScript разобраны синтаксическим анализатором TypeScript. Сопоставлены экспортируемые обработчики, точки входа, npm-скрипты и наборы проверок. |
| Документация | В исходном снимке 181 Markdown-файл, включая спецификации, отчёты и инструкции инструментов. Проверены локальные ссылки, сопоставлены тематические руководства и код. |
| Данные | Проверен синтаксис JSON с учётом комментариев в tsconfig. Из исходников собраны [маршруты](HTTP-ROUTES.md) и [декларации таблиц](DATA-MAP.md). |

Это статическая проверка репозитория. Она не подтверждает состояние серверов, выбранные Google адреса, фактическую доставку писем или сообщений, состояние БД и настроек GitHub Environments. Архивы, лицензии и исходные отчёты сохраняют исторический контекст.

## Keep documentation in sync

| Что меняется | Какие документы проверить |
| --- | --- |
| Обработчик route.ts, middleware, локаль | [Справочник HTTP](HTTP-ROUTES.md), [обзор backend](../backend/src/api/README.md), [маршруты SR и EN](BROWSER-LANGUAGE.md) |
| Витрина, корзина, оформление | [Frontend](../frontend/README.md), [заказ](CHECKOUT.md), [корзина](CUSTOMER-CART.md), [доставка](PRODUCT-DELIVERY.md) |
| Таблица, событие или задача | [Карта данных](DATA-MAP.md), [скрипты](../backend/src/scripts/README.md), [события](../backend/src/subscribers/README.md), [расписания](../backend/src/jobs/README.md) |
| Роли и разделы Dashboard | [Админка](../backend/src/admin/README.md), [доступ сотрудников](CUSTOMER-ADMIN-ACCESS.md) |
| Публичные адреса и тексты | [Метаданные](PRODUCT-SEO.md), [Google Search Console](GOOGLE-SEARCH-CONSOLE.md), [фиды](PRODUCT-FEEDS.md) |
| Новые тесты, discovery или матрица CI | [Каталог тестов](TESTING.md), [правила](TESTING-RULES.md) |
| Окружение или деплой | [Переменные](ENVIRONMENT.md), [стенд](STAGING.md), [VPS](../DEPLOY.md), [чек-лист](RELEASE-CHECKLIST.md) |

## Repeat the inventory

Из корня репозитория проверьте состав изменений. Для сравнения с последним снимком используйте следующие команды.

```sh
git diff --name-status 46bb5a38c9b567126e2f76fce624f6ae436947c0 HEAD
git ls-files -- 'frontend/src/app/**/route.ts' 'backend/src/api/**/route.ts'
git ls-files -- 'frontend/tests/*.test.mjs' 'backend/tests/*.cjs' 'backend/integration-tests/http/*.spec.ts'
git ls-files -- '*.md'
git diff --check
```

При изменении набора файлов укажите новый базовый SHA и дату среза в указателе. При добавлении страниц сделайте их доступными из [оглавления](README.md). Проверьте ссылки на файлы и якоря после переименования заголовков. В датированных отчётах оставляйте исходный результат, а новое наблюдение оформляйте отдельно.
