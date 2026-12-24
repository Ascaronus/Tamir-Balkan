# Scheduled Jobs

Medusa загружает три фоновые задачи. У всех задано `concurrency: "forbid"`. Интервал задаёт частоту проверки, но не гарантирует время фактической доставки.

| Файл | Имя и интервал | Действие |
| --- | --- | --- |
| [tamir-chat.ts](tamir-chat.ts) | tamir-chat-delivery · 10 с | Вызывает drainChat для очереди и pruneChat для очистки. Обработка также запускается после записи сообщения. |
| [order-telegram.ts](order-telegram.ts) | tamir-order-telegram · 10 с | До 20 вызовов deliverOrder за цикл, с остановкой при отсутствии следующего задания. Один заказ может требовать создания темы и нескольких отправок. |
| [product-feed.ts](product-feed.ts) | tamir-product-feed · 30 с | При заданном MEDUSA_PUBLIC_BACKEND_URL вызывает audit и run для фида. Это проверка необходимости обновления, а не безусловная публикация XML каждые 30 секунд. |

## Troubleshooting

1. Проверьте окружение нужного процесса и наличие схем из [setup-reviews.ts](../scripts/setup-reviews.ts). Адрес сервиса должен соответствовать среде. Для [чата и уведомлений](../utils/chat/public-backend-origin.ts) нужен HTTP(S) origin без реквизитов, параметров, фрагмента и пути приложения. Одного NODE_ENV для различения стенда и production недостаточно.
2. Если нет задания по заказу, проверьте [условия подписчика](../subscribers/order-telegram.ts). Если оно есть, откройте [состояние доставки](../api/admin/orders/%5Bid%5D/telegram-delivery/route.ts). Обработчик выбирает pending с наступившим next_at для нужной группы.
3. В [delivery.ts](../utils/order-telegram/delivery.ts) зависшее sending старше пяти минут переводится в review. Перед повтором проверьте Telegram. Неоднозначный результат требует ручной проверки. При однозначных ошибках повторы ограничены восемью попытками. Состояния sent, stopped и failed не эквивалентны.
4. Для фида откройте историю публикации и проверьте последнюю успешную версию. Расписания импорта Rozetka среди этих задач нет.

[Подписчики](../subscribers/README.md) · [Чат](../../../docs/TAMIR-CHAT.md) · [Заказы](../../../docs/CHECKOUT.md) · [Фиды](../../../docs/PRODUCT-FEEDS.md)
