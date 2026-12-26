# customer-orders Specification

> **История заказов** · [Руководство](../../../docs/CHECKOUT.md) · [Материал для сверки](../../../frontend/tests/order-history.test.mjs)
>
> Пример проверки. Раскройте заказ и сверьте строки и итог с подтверждением покупки. Во втором тестовом аккаунте история первого должна отсутствовать.
>
> Требований в документе — 4. [Account page is available on Serbian and English paths only to authenticated users](#requirement-account-page-is-available-on-serbian-and-english-paths-only-to-authenticated-users) · [Order details expand line items and totals line by line](#requirement-order-details-expand-line-items-and-totals-line-by-line) · [Order access is owner-restricted at the Store API level](#requirement-order-access-is-owner-restricted-at-the-store-api-level)

## Purpose
Фиксирует текущее поведение личного кабинета покупателя tamir.rs: страницы `/rs/nalog` и `/en/account`, список заказов с пагинацией, разворачиваемые детали заказа (номер, статусы, позиции, суммы) и доступ исключительно к заказам текущего аутентифицированного покупателя.

## Requirements

### Requirement: Account page is available on Serbian and English paths only to authenticated users

Страница кабинета обязана (MUST) быть доступна по путям `/rs/nalog` (rewrite на внутреннюю реализацию `/rs/account`) и `/en/account` с `noindex`; без активной сессии покупателя (`tb_customer_session`) страница обязана (MUST) показать приглашение войти вместо каких-либо данных заказов.

#### Scenario: Account page without a customer session

- **WHEN** неавторизованный посетитель открывает `/rs/nalog`
- **THEN** страница показывает кнопку входа на `/rs/nalog/prijava`
- **AND** персональные данные и заказы не отображаются

### Requirement: Order list loads through /store/orders with pagination by 50

Кабинет обязана (MUST) загружать заказы покупателя через `GET /store/orders` страницами по 50 (`offset`/`limit`) и показывать для каждого номер `display_id`, дату создания, итоговую сумму, статус заказа и статус доставки; пустой список обязан (MUST) показывать сообщение об отсутствии заказов.

#### Scenario: Displaying the order history

- **WHEN** авторизованный покупатель открывает кабинет
- **THEN** отображаются его заказы с номером, датой, суммой и статусами
- **AND** доступны кнопки перехода на предыдущую и следующую страницу по 50 записей

### Requirement: Order details expand line items and totals line by line

В списке кабинета покупатель обязан (MUST) иметь возможность развернуть детали заказа: frontend вызывает `GET /store/orders` с `id={order_id}` и полями `id,display_id,status,currency_code,total,subtotal,shipping_total,tax_total,discount_total,*items` и показывает позиции (название товара, вариант, количество, цена за единицу, сумма строки), а также подытог, скидку, доставку, налог и итог в валюте заказа, отформатированные по локали; статусы обязаны (MUST) переводиться на язык интерфейса.

#### Scenario: Expanding order details

- **WHEN** покупатель нажимает кнопку деталей в строке заказа
- **THEN** frontend получает заказ по id и отображает позиции и все суммы
- **AND** повторное нажатие скрывает детали без повторного запроса

### Requirement: Order access is owner-restricted at the Store API level

Все чтения заказов из кабинета обязана (MUST) выполнять через эндпоинты `/store/orders...` Medusa Store API, привязанные к сессии текущего покупателя; frontend обязана (MUST) дополнительно сверять ответ (`found.id === order.id`) и при отсутствии заказа показывать ошибку загрузки с повтором, а не данные чужого заказа.

#### Scenario: Order unavailable to the current customer

- **WHEN** `GET /store/orders?id={id}` не возвращает заказ (он не принадлежит текущей сессии покупателя)
- **THEN** frontend показывает сообщение об ошибке загрузки с кнопкой повтора
- **AND** содержимое чужого заказа не отображается

#### Scenario: Guest without a receipt does not see the order

- **WHEN** неавторизованный посетитель открывает страницу подтверждения заказа без квитанции в `sessionStorage`
- **THEN** страница показывает состояние «не подтверждено»
- **AND** `GET /store/orders` без сессии покупателя не раскрывает заказ
