# TAMIR Balkan

TAMIR — интернет-магазин для Сербии. Витрина работает на сербском и английском языках. В обеих версиях покупатели видят один ассортимент, общий остаток и цены в RSD. Заказы и корзины обслуживает Medusa.

![От каталога до отправки заказа — иллюстрация для руководства TAMIR](docs/images/storefront.webp)

| Ваша задача | Где начать |
| --- | --- |
| Понять устройство магазина | [Архитектура в схемах](docs/ARCHITECTURE.md) |
| Проверить покупку или разобраться в сбое | [Ручная проверка](docs/QA-PLAYBOOK.md) |
| Изменить ассортимент или права | [Работа с каталогом](docs/README.md#working-with-the-catalog) · [Доступ сотрудников](docs/CUSTOMER-ADMIN-ACCESS.md) |
| Развернуть локальную копию | [Установка](#local-setup) · [Первый запуск](#first-run) |

[Документация](docs/README.md) · [Карта репозитория](docs/FILE-INDEX.md) · [API](docs/HTTP-ROUTES.md) · [Тестирование](docs/TESTING.md) · [SHA и выпуск](docs/RELEASE-CHECKLIST.md)

## Follow one purchase

Для знакомства с проектом выберите тестовый товар с известным остатком. Откройте его на двух языках и сравните SKU, вариант и цену. Добавьте одну единицу, обновите страницу и проверьте [корзину](docs/CUSTOMER-CART.md).

На изолированном стенде завершите [оформление](docs/CHECKOUT.md). Найдите заказ в панели по номеру и сверьте состав, доставку и итог. Если письмо не пришло, сначала проверьте [канал отправки](docs/EMAIL.md). Повторная покупка может создать второй заказ.

Для разбора расхождения сохраните язык, версию сборки и шаг, на котором впервые изменились данные. [Навигатор по симптомам](docs/README.md#troubleshooting) поможет выбрать следующий документ.

## Working Addresses

| Назначение | Адрес |
| --- | --- |
| Вход на сайт (308 → `/rs`) | https://tamir.rs |
| Главная SR / EN | https://tamir.rs/rs · https://tamir.rs/en |
| Каталог SR / EN | https://tamir.rs/rs/catalog · https://tamir.rs/en/catalog |
| [Товарный фид Сербии](docs/PRODUCT-FEEDS.md) | https://tamir.rs/feeds/products-rs.xml |
| Товар SR / EN | https://tamir.rs/rs/products/... · https://tamir.rs/en/products/... |
| Корзина SR / EN | https://tamir.rs/rs/korpa · https://tamir.rs/en/cart |
| Избранное SR / EN | https://tamir.rs/rs/wishlist · https://tamir.rs/en/wishlist |
| Кабинет SR / EN | https://tamir.rs/rs/nalog · https://tamir.rs/en/account |
| Оформление SR / EN | https://tamir.rs/rs/checkout · https://tamir.rs/en/checkout |
| API / админка | https://api.tamir.rs · https://api.tamir.rs/app |

`/rs` и `/en` открывают главную без перенаправления в каталог. Корень `/` постоянно ведёт на сербскую
версию: **308 на `/rs`**, без учёта cookie `store_locale` и языка браузера — это согласовано с canonical
`/rs`. Английская версия открывается через переключатель или прямой адрес `/en`. Сербские служебные
адреса (`/rs/korpa`, `/rs/nalog`, `/rs/wishlist`) — публичные; внутренние адреса вида `/rs/cart`
перенаправляются на них. [Правила и все маршруты](docs/BROWSER-LANGUAGE.md).

## Stack and Structure

- `frontend/`: Next.js 16.4.5, React 19, TypeScript, Tailwind CSS 4, Manrope.
- `backend/`: Medusa 2.13.6, стандартный модуль переводов, расширения админки и API.
- `docker-compose.yml`: PostgreSQL 16 и Redis 7 для разработки.
- `scripts/`: проверка конфигурации, сборка и активация релиза на VPS.
- `.github/workflows/`: CI на Node 20.20.2 и 24; выпуск `main` через GitHub Actions.
- `docs/`: инструкции администратора, API, переводы, SEO, тестирование и эксплуатация.

## Local Setup

Нужны Node.js 24 (либо проверяемый CI Node 20.20.2), npm и Docker Compose. Окружение описано в [ENVIRONMENT.md](docs/ENVIRONMENT.md).

```bash
npm ci
npm run deps
```

Создайте корневой `.env`, `backend/.env` и `frontend/.env.local` из соответствующих `.env.example` и заполните их по [инструкции хранения секретов](docs/SECRETS.md). Затем запустите `npm run infra:up` и в **локальной** базе выполните:

```bash
cd backend
npx medusa db:migrate
npm run store-locales
npx medusa exec ./src/scripts/setup-reviews.ts
npx medusa exec ./src/scripts/setup-decimal-attributes.ts
cd ..
npm run dev
```

Создайте администратора и настройте магазин: регион Сербия/RSD, канал продаж, его publishable key, склад и доставку. Демо `seed` используйте только в отдельной учебной базе. [Backend](backend/README.md).

Витрина: `http://localhost:3000`; API: `http://localhost:9000`; админка: `http://localhost:9000/app`.

`npm run dev` поднимает Docker Compose и оба приложения; занятые порты автоматически не освобождает. `npm run dev:nodocker` использует уже запущенную инфраструктуру. `npm run stop` останавливает Compose; процессы dev останавливаются отдельно через Ctrl+C. Именованный том PostgreSQL сохраняется.

## First Run

1. Откройте [проверку API](http://localhost:9000/health). Если она не отвечает, проверьте запуск backend и подключение к локальной БД.
2. Откройте [панель](http://localhost:9000/app). Убедитесь, что товар опубликован в канале витрины. Проверьте вариант, остаток и цену для Сербии.
3. Сравните [сербский каталог](http://localhost:3000/rs/catalog) и [английский каталог](http://localhost:3000/en/catalog). Если пусты оба, проверьте регион и связь ключа с каналом. Если недоступна только английская карточка, проверьте [готовность перевода](docs/LOCALIZATION.md).
4. Добавьте доступный вариант в корзину и сверьте сумму. Для полноценной проверки нужны настроенные доставка и оплата. Далее используйте [пример заказа](docs/QA-PLAYBOOK.md#worked-example).

## Key Features

- [Общая шапка и подвал](docs/SUPPORT-CONTACTS.md) на страницах SR и EN. Телефон, Viber, WhatsApp и Telegram доступны и гостям, и покупателям после входа.
- [Товарный фид Сербии](docs/PRODUCT-FEEDS.md) для Google Merchant Center. В Medusa откройте **Расширения → Товарные фиды**, чтобы проверить публикацию, исключённые SKU и историю версий.
- Импорт XML Rozetka с предпросмотром, выбором товаров, редактированием цен, вариантов, категорий и переводов. Фото по умолчанию копируются на сервер; адрес источника сохраняется в настройках магазина.
- Переводы товаров, категорий и опций SR/EN; отдельные адреса товаров и категорий, переадресация старых адресов категорий и 404 для неактуальных адресов товара.
- Фильтры каталога, складские ограничения, галерея с увеличением при наведении, отзывы и модерация.
- Гостевая корзина и [оформление заказа](docs/CHECKOUT.md), корзина покупателя с восстановлением после входа, предпросмотр корзины при наведении на значок в шапке.
- Вход и регистрация с подтверждением по email и CAPTCHA, восстановление пароля, сессия покупателя в cookie; имя и меню аккаунта в шапке, диалог входа из шапки, избранного и отзывов.
- Избранное покупателя: сердца в карточках и на странице товара, счётчик в шапке, страница избранного.
- TAMIR Chat: чат с посетителем на витрине, диалоги и ответы в админке, доставка в Telegram по умолчанию выключена.
- [Темы заказов в Telegram](docs/TAMIR-CHAT.md#темы-заказов-с-витрины-tb-37) создаются в той же группе, где операторы отвечают клиентам.
- [Редактура title, description и H1](docs/PRODUCT-SEO.md), структурированные данные WebSite, Organization, Product, BreadcrumbList и CollectionPage. [Инструкции Codex](docs/seo/README.md) для повторного аудита.
- [Назначение администратора и привязка сотрудника](docs/CUSTOMER-ADMIN-ACCESS.md), журнал активности и отзыв доступа.

## Checks and Release

```bash
npm --prefix frontend test
npm --prefix frontend run lint -- --quiet
npm --prefix frontend run build
```

Полный порядок: [TESTING.md](docs/TESTING.md). Следующий релиз сначала проверяется на стенде
`test.tamir.rs` / `test-api.tamir.rs` — он деплоится автоматически после зелёного Verify на push в `main`,
если изменение не исключено фильтрами [Verify](.github/workflows/verify.yml). Для правок только в Markdown, docs/ и openspec/ после слияния автоматического выпуска нет. [Стенд](docs/STAGING.md) и [ручной выпуск на production](docs/RELEASE-CHECKLIST.md) используют проверенный SHA. Выпуск и резервные копии: [DEPLOY.md](DEPLOY.md).
Не пересобирайте работающий каталог релиза вручную и не коммитьте `.env`, ключи, пароли или дампы.

Юридические тексты и реквизиты требуют отдельного согласования владельцем: техническая готовность магазина не означает завершение этой работы. [Текущее состояние](docs/LEGAL-AND-COOKIES.md).
