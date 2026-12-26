# HTTP Route Reference

[Request example](#request-example) · [Medusa Admin](#medusa-admin) · [Medusa Feed](#medusa-feed) · [Medusa Webhooks](#medusa-webhooks) · [Medusa Store](#medusa-store) · [Next.js](#nextjs) · [Dynamic handlers](#dynamic-handlers)

Срез пользовательских обработчиков на 26 декабря 2026. В 46 файлах route.ts объявлены 62 сочетания метода и шаблона пути. Один маршрут может обрабатывать несколько действий. Встроенные маршруты Medusa, серверные страницы Next.js и адреса файлов сюда не входят.

- Витрина принимает запросы на https://tamir.rs, Medusa на https://api.tamir.rs. Для стенда используйте соответствующую пару test.tamir.rs и test-api.tamir.rs.
- Методы ниже — экспорты обработчиков. Для проверки доступа смотрите [middleware](../backend/src/api/middlewares.ts), [политику ролей](../backend/src/utils/staff-access-policy.ts) и конкретную реализацию. Доступность кнопки не определяет права.
- В путях `{id}` обозначает подстановку одного сегмента, `{...path}` — остатка пути. Ссылки открывают исходный обработчик. Не отправляйте реальные токены в примерах и отчётах.

## Request example

При чтении товара в браузере адрес может начинаться с `/api/medusa/store/products`. Первую часть обрабатывает Next.js, а `/store/products` — Medusa. Для серверного рендеринга [SDK](../frontend/src/lib/medusa.ts) использует прямой адрес backend. Сначала определите, какой слой вернул ошибку, затем проверьте ключ канала, локаль и наличие сессии. [Схема запроса](ARCHITECTURE.md#request-paths).

## Medusa Admin

| Метод | Путь | Назначение |
| --- | --- | --- |
| GET | [`/admin/assigned-admin-badges`](../backend/src/api/admin/assigned-admin-badges/route.ts) | Статусы назначений и связей для списка покупателей или сотрудников. До 100 ID за запрос |
| GET | [`/admin/custom`](../backend/src/api/admin/custom/route.ts) | Технический ответ |
| GET, POST | [`/admin/customers/{id}/staff-link`](../backend/src/api/admin/customers/%5Bid%5D/staff-link/route.ts) | Просмотр, поиск по q и действия grant_admin, link, unlink |
| POST | [`/admin/homepage-banners/media`](../backend/src/api/admin/homepage-banners/media/route.ts) | Загрузка медиа баннера |
| GET, POST | [`/admin/homepage-banners`](../backend/src/api/admin/homepage-banners/route.ts) | Чтение и управление каруселью |
| GET | [`/admin/orders/{id}/telegram-delivery`](../backend/src/api/admin/orders/%5Bid%5D/telegram-delivery/route.ts) | Доставка уведомления о заказе и код ошибки |
| GET, POST | [`/admin/product-feeds`](../backend/src/api/admin/product-feeds/route.ts) | Отчёт, состояние публикации и операции с фидом |
| GET, POST | [`/admin/products/{id}/localized-url`](../backend/src/api/admin/products/%5Bid%5D/localized-url/route.ts) | Чтение и изменение локализованного адреса товара |
| POST | [`/admin/products/{id}/option-translations/translate`](../backend/src/api/admin/products/%5Bid%5D/option-translations/translate/route.ts) | Перевод опций товара |
| POST | [`/admin/reviews/{id}`](../backend/src/api/admin/reviews/%5Bid%5D/route.ts) | Модерация конкретного отзыва |
| GET | [`/admin/reviews`](../backend/src/api/admin/reviews/route.ts) | Список для модерации |
| POST | [`/admin/rozetka/import`](../backend/src/api/admin/rozetka/import/route.ts) | Импорт подготовленного товара и вариантов |
| GET, POST | [`/admin/rozetka`](../backend/src/api/admin/rozetka/route.ts) | Предпросмотр XML |
| GET, POST | [`/admin/rozetka/settings`](../backend/src/api/admin/rozetka/settings/route.ts) | Чтение и сохранение настроек источника |
| POST | [`/admin/rozetka/translate`](../backend/src/api/admin/rozetka/translate/route.ts) | Перевод данных импорта |
| GET | [`/admin/staff-activity`](../backend/src/api/admin/staff-activity/route.ts) | Просмотр активности сотрудников |
| POST | [`/admin/staff-activity/visits`](../backend/src/api/admin/staff-activity/visits/route.ts) | Регистрация посещения |
| GET, POST | [`/admin/tamir-chat/{action}`](../backend/src/api/admin/tamir-chat/%5Baction%5D/route.ts) | Настройки, операторы, история и ответы. Действия приведены ниже |

## Medusa Feed

| Метод | Путь | Назначение |
| --- | --- | --- |
| GET | [`/feeds/products-rs`](../backend/src/api/feeds/products-rs/route.ts) | Последний опубликованный XML для витрины |

## Medusa Webhooks

| Метод | Путь | Назначение |
| --- | --- | --- |
| POST | [`/hooks/tamir-chat`](../backend/src/api/hooks/tamir-chat/route.ts) | Входящий webhook Telegram |

## Medusa Store

| Метод | Путь | Назначение |
| --- | --- | --- |
| GET | [`/store/catalog/products`](../backend/src/api/store/catalog/products/route.ts) | Каталог с фильтрами и сортировкой |
| GET, POST | [`/store/chat/{action}`](../backend/src/api/store/chat/%5Baction%5D/route.ts) | Диалоги посетителя. Действия приведены ниже |
| GET | [`/store/chat/stream`](../backend/src/api/store/chat/stream/route.ts) | Поток событий чата |
| GET | [`/store/custom`](../backend/src/api/store/custom/route.ts) | Технический ответ |
| GET, POST | [`/store/customer-admin-link`](../backend/src/api/store/customer-admin-link/route.ts) | Видимость ссылки и начало входа сотрудника |
| POST | [`/store/customer-admin-session`](../backend/src/api/store/customer-admin-session/route.ts) | Обмен одноразового кода на сессию сотрудника |
| POST | [`/store/customer-cart`](../backend/src/api/store/customer-cart/route.ts) | Восстановление корзины покупателя |
| GET | [`/store/homepage-banners`](../backend/src/api/store/homepage-banners/route.ts) | Публичная карусель |
| POST | [`/store/password-reset/start`](../backend/src/api/store/password-reset/start/route.ts) | Начало восстановления пароля |
| POST | [`/store/password-reset/verify`](../backend/src/api/store/password-reset/verify/route.ts) | Проверка кода и смена пароля |
| GET | [`/store/product-delivery`](../backend/src/api/store/product-delivery/route.ts) | Расчёт доступной доставки для product_id |
| GET | [`/store/product-redirects/{handle}`](../backend/src/api/store/product-redirects/%5Bhandle%5D/route.ts) | Разрешение адреса товара |
| GET | [`/store/products`](../backend/src/api/store/products/route.ts) | Стандартная выдача Medusa с проверкой параметров и экранированием поиска |
| POST | [`/store/registration/start`](../backend/src/api/store/registration/start/route.ts) | Начало регистрации и отправка кода |
| POST | [`/store/registration/verify`](../backend/src/api/store/registration/verify/route.ts) | Проверка кода и активация |
| POST | [`/store/reviews/{id}/vote`](../backend/src/api/store/reviews/%5Bid%5D/vote/route.ts) | Реакция покупателя на отзыв |
| GET, POST | [`/store/reviews`](../backend/src/api/store/reviews/route.ts) | Опубликованные отзывы и создание отзыва |
| GET | [`/store/reviews/summary`](../backend/src/api/store/reviews/summary/route.ts) | Сводка рейтингов нескольких товаров |
| DELETE | [`/store/wishlist/{productId}`](../backend/src/api/store/wishlist/%5BproductId%5D/route.ts) | Удаление товара из избранного |
| GET, POST | [`/store/wishlist`](../backend/src/api/store/wishlist/route.ts) | Список и добавление в избранное |

## Next.js

| Метод | Путь | Назначение |
| --- | --- | --- |
| POST | [`/api/auth/login`](../frontend/src/app/api/auth/login/route.ts) | Вход покупателя |
| POST | [`/api/auth/logout`](../frontend/src/app/api/auth/logout/route.ts) | Выход покупателя |
| GET, POST | [`/api/chat/{...path}`](../frontend/src/app/api/chat/%5B...path%5D/route.ts) | Прокси чата витрины |
| POST | [`/api/locale`](../frontend/src/app/api/locale/route.ts) | Запись store_locale для sr или en |
| GET, POST, PUT, PATCH, DELETE | [`/api/medusa/{...path}`](../frontend/src/app/api/medusa/%5B...path%5D/route.ts) | Прокси для маршрутов store |
| GET | [`/feeds/products-rs.xml`](../frontend/src/app/feeds/products-rs.xml/route.ts) | Публичная выдача фида на домене магазина |

## Dynamic handlers

| Путь | Чтение GET | Запись POST |
| --- | --- | --- |
| /store/chat/{action} | config, conversations, image, messages | session, claim, delete, image-message, messages, reopen, context |
| /admin/tamir-chat/{action} | image, access, order-notifications, settings, operators, conversations, dialog, overview, history | order-notifications, settings, secrets, telegram-check, telegram-webhook, telegram-test, translation-test, operators, status, seen, reply, retry, delete |

Проверяйте права для каждого действия отдельно. [Чат](TAMIR-CHAT.md) и [доступ сотрудников](CUSTOMER-ADMIN-ACCESS.md) описывают разные уровни полномочий.

## Request boundaries

- **Витрина.** /api/medusa принимает только пути с первым сегментом store. Лимит тела запроса 512 КиБ, таймаут upstream 20 секунд. Прокси переносит ключ канала и локаль, подставляет авторизацию из сессии. При ответе 401 он очищает cookie сессии. Для чата и входа используются отдельные обработчики.
- **Язык.** POST /api/locale принимает JSON `{"locale":"sr"}` или `{"locale":"en"}`. Некорректный JSON и неподдерживаемая локаль дают 400. Локаль Medusa для сербского — sr-RS. Запрос категорий передаёт locale в URL для разделения кэша. Корень ведёт на /rs независимо от cookie.
- **Каталог.** GET /store/products валидирует неотрицательные целые limit и offset, сортировку и экранирует специальные символы поиска. Для фильтров витрины см. [отдельный контракт](CATALOG-API.md).
- **Фид.** Для интеграции используйте [публичный XML](https://tamir.rs/feeds/products-rs.xml). Диагностика и публикация описаны в [инструкции](PRODUCT-FEEDS.md).
- **Сессии.** Вход покупателя в магазин и выдача сессии сотрудника раздельны. Для проверки одноразовой ссылки используйте [сценарий назначения и отзыва](CUSTOMER-ADMIN-ACCESS.md).

[Обзор API](../backend/src/api/README.md) · [Проверки](TESTING.md) · [Все документы](README.md)


## Trace a request

Например, покупатель видит ссылку на панель, но вход не завершается. В DevTools сохраните последовательность запросов с включённым Preserve log.

| Этап | Наблюдение | Граница проверки |
| --- | --- | --- |
| Видимость | `GET /store/customer-admin-link` и поле `visible` | Показывать ли переход текущему покупателю |
| Начало | `POST /store/customer-admin-link` | Какой [режим доступа](CUSTOMER-ADMIN-ACCESS.md) назначен |
| Обмен при делегированном входе | `POST /store/customer-admin-session` | Создана ли сессия панели |
| Загрузка раздела | Первый запрос данных в панели | Разрешён ли раздел этой роли |

В отчёт достаточно включить метод, путь без параметров, статус, время и роль. Удалите из снимков заголовки авторизации, одноразовые коды и данные покупателя.
