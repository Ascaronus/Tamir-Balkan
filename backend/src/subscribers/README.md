# TAMIR Events

Medusa загружает эти subscribers; у каждого стабильный `subscriberId`.

| Файл | События | Работа |
| --- | --- | --- |
| `customer-welcome.ts` | `customer.created` | Welcome email только активному покупателю с `has_account=true`; row lock и marker в metadata защищают от обычных повторов |
| [order-telegram.ts](order-telegram.ts) | `order.placed` | Ставит в очередь заказ витрины при активной настройке текущего origin. Проверяются время включения, признак storefront, отсутствие черновика и удаления, связь с завершённой корзиной. Конфликт по order_id игнорируется. Отправляет [фоновая задача](../jobs/README.md). |
| `order-confirmation.ts` | `order.placed` | Чек-письмо по размещённому заказу; пропускает draft-заказы, отменённые, с `no_notification` и без email; row lock и marker `tamir_order_email_sent_at` в metadata защищают от повторной отправки |
| `product-feed.ts` | Изменения каталога, переводов, цен, акций, остатков и каналов продаж, создание и отмена заказа | Помечает [фид](../../../docs/PRODUCT-FEEDS.md) для пересчёта. Задание `src/jobs/product-feed.ts` проверяет очередь каждые 30 секунд. Для обеих частей нужен `MEDUSA_PUBLIC_BACKEND_URL`. |
| `product-localized-url.ts` | `product.created`, `product.updated`, `translation.created/updated/deleted` | Синхронизация EN URL и готовности контента; translation-события обрабатываются только для product/en |
| `category-localized-url.ts` | `product-category.created/updated`, `translation.created/updated` | Native названия и стабильные SR/EN category handles; translation-события только для product_category |

Создание категории разрешает заполнение недостающих переводов. Изменение имени не должно молча переименовывать закреплённый URL. Восстановление/подготовка существующих данных также выполняется `prepare-english-store.ts`.

Welcome email отправляется после создания аккаунта. Он не является проверкой email: код подтверждения отправляет registration API до создания аккаунта. Сбой welcome не откатывает аккаунт; гарантированной durable очереди писем этот subscriber не добавляет. Сбой после принятия письма SMTP, но до записи marker, оставляет возможность повторной доставки. [Email](../../../docs/EMAIL.md).

Не обходите commerce workflows ручной записью, ожидая тех же событий. Для проверки правил используйте SQL-интеграции URL/локализации и email unit tests из [TESTING.md](../../../docs/TESTING.md).

## Trace an event

Событие `order.placed` обрабатывают [почтовый](order-confirmation.ts) и [Telegram](order-telegram.ts) подписчики. Сверяйте результат каждого по одному ID заказа. Повторное оформление создаст ещё один заказ и затруднит диагностику.

Для `customer.created` проверьте [приветственное письмо](customer-welcome.ts) отдельно от кода регистрации. Если после перевода изменился URL, определите тип объекта — [товар](product-localized-url.ts) или [категория](category-localized-url.ts). Для старого адреса в XML дополнительно проверьте [события фида](product-feed.ts) и [задачу публикации](../jobs/product-feed.ts).
