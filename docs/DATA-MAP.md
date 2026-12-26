# Data and Application Boundaries

## Trace one purchase

В диагностике начинайте с объекта, который видел покупатель. Номер из интерфейса, ID записи и ID варианта относятся к разным объектам. Достаточно сверки через доступные интерфейсы и API в режиме чтения.

| Имеется | С чем сопоставить | Чего это ещё не доказывает |
| --- | --- | --- |
| Ссылка товара | Выбранный `v_id` и SKU | Другой вариант той же модели может иметь другую цену |
| Гостевая корзина | `tb_cart_id` и строки ответа корзины | Совпадение email не подтверждает владельца аккаунта |
| Номер покупки | `display_id` в панели и внутренний `id` | Подтверждение заказа не доказывает отправку сообщения |
| ID заказа | Состояние [очереди](TAMIR-CHAT.md#order-delivery-states) и запись в истории | Статус отправки не означает прочтение |

Витрина Next.js отвечает за локализованные страницы, HTML и браузерные маршруты. Medusa обслуживает каталог, остатки, корзину и заказы. Обе локали используют один рынок Сербии. В админке меняются данные магазина, в Git — шаблоны, переводы интерфейса и часть редакторских текстов.

## Where to look first

| Вопрос | Источник | Как проверить |
| --- | --- | --- |
| Почему товар на английском недоступен? | [Локализация](LOCALIZATION.md), product.handle, metadata.en_handle и en_content_ready | Сверить текущий адрес, публикацию, канал продаж и заполнение EN. Старая запись адреса не открывает карточку. |
| Почему название в корзине отличается от H1? | [Редактура витрины](PRODUCT-SEO.md#editorial-metadata) и локализованное имя Medusa | Сопоставить путь и текущую редакцию описания. Переименование SEO не переименовывает позиции заказа. |
| Где восстанавливается корзина? | [Клиент](../frontend/src/lib/cart/cart-storage.ts) и [сервер](../backend/src/utils/customer-cart.ts) | tb_cart_id в localStorage — гостевой указатель. Корзину аккаунта проверяют после входа, в том числе в другом браузере. |
| Где живёт сессия? | [Обработка сессии](../frontend/src/lib/auth/session.ts) | Cookie tb_customer_session относится к покупателю. store_locale хранит выбор языка. Сессию Medusa Admin проверять отдельно. |
| Почему сумма доставки видна только в checkout? | [Метод доставки](../backend/src/api/store/product-delivery/route.ts) | При requires_checkout сверить варианты после ввода адреса. Не подставлять в разметку нулевой тариф вместо неизвестного. |
| Почему нет заказа в Telegram? | [Подписчик](../backend/src/subscribers/order-telegram.ts) и [обработчик очереди](../backend/src/utils/order-telegram/delivery.ts) | Начать с факта заказа и его происхождения, затем проверить включение для текущего origin, состояние очереди и результат доставки. |
| Почему XML отстаёт от каталога? | [Фоновые задачи](../backend/src/jobs/README.md) и [публикация](PRODUCT-FEEDS.md) | Проверить метку обновления, паузу, результат последней попытки и активную опубликованную версию. |

## PostgreSQL extensions

В коде найдено 34 именованные таблицы TAMIR, объявленные в 12 файлах через CREATE TABLE IF NOT EXISTS. Это перечень деклараций проекта. Фактическую версию схемы конкретной базы он не подтверждает. Стандартные сущности Medusa и её миграции сюда не включены.

[setup-reviews.ts](../backend/src/scripts/setup-reviews.ts) объединяет создание структур в транзакции. Изменения точности размеров и веса идут [отдельным шагом](../backend/src/scripts/setup-decimal-attributes.ts). При ошибке после развёртывания проверьте журнал обоих шагов и подключение процесса к нужной базе.

| Подсистема и код | Таблицы |
| --- | --- |
| [Чат, операторы, изображения, события и очередь](../backend/src/utils/chat/schema.ts) | `tamir_chat_settings`, `tamir_chat_secret`, `tamir_chat_operator`, `tamir_chat_guest`, `tamir_chat_conversation`, `tamir_chat_message`, `tamir_chat_image`, `tamir_chat_outbox`, `tamir_chat_telegram_ref`, `tamir_chat_update`, `tamir_chat_event`, `tamir_chat_connection`, `tamir_chat_rate` |
| [Связь покупателя с корзиной](../backend/src/utils/customer-cart.ts) | `tamir_customer_cart` |
| [Карусель и медиа](../backend/src/utils/homepage-banners.ts) | `tamir_homepage_carousel`, `tamir_banner_media` |
| [Частота входа](../backend/src/utils/login-rate-limit.ts) | `tamir_login_rate` |
| [Настройки и очередь заказов](../backend/src/utils/order-telegram/config.ts) | `tamir_order_telegram_settings`, `tamir_order_telegram_delivery` |
| [Восстановление пароля](../backend/src/utils/password-reset.ts) | `tamir_password_reset` |
| [Публикации, проверки и состояние фида](../backend/src/utils/product-feed/schema.ts) | `tamir_feed_version`, `tamir_feed_state`, `tamir_feed_log`, `tamir_feed_check` |
| [История адресов](../backend/src/utils/product-urls.ts) | `tamir_product_url` |
| [Подтверждение регистрации](../backend/src/utils/registration-code.ts) | `tamir_registration_code` |
| [Отзывы, голоса, аудит и лимиты](../backend/src/utils/review-schema.ts) | `tamir_review`, `tamir_review_vote`, `tamir_review_audit`, `tamir_review_rate` |
| [Связи сотрудников, билеты входа и журнал](../backend/src/utils/staff-links.ts) | `tamir_customer_staff_link`, `tamir_staff_sign_in_ticket`, `tamir_staff_activity` |
| [Избранное](../backend/src/utils/wishlist.ts) | `tamir_customer_favorite` |

## Operational checks

- Если приложение сообщает об отсутствующей таблице, установите версию кода, среду и последнюю завершённую операцию по журналам. Не накатывайте отдельные фрагменты SQL из таблицы выше.
- Для диагностики используйте идентификаторы заказа, задачи или релиза. Не прикладывайте к задачам значения cookie, одноразовых кодов, ключей, тексты личных диалогов или полные дампы.
- Перед обновлением базы стенда изучите [порядок анонимизации и восстановления](STAGING.md). Для релиза на VPS используйте [процедуру резервного копирования и восстановления](../DEPLOY.md).
