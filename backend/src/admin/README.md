# TAMIR Admin Extensions

## Find the control

Откройте `/app` в нужной среде. Перед изменением настроек проверьте, под каким сотрудником открыта панель. Для расследования достаточно начать с чтения.

| Задача | Где открыть | Что проверить |
| --- | --- | --- |
| Изменить баннер | [Карусель](../../../docs/HOMEPAGE-BANNERS.md) | Черновик, локаль и активная версия |
| Разобрать цену в выгрузке | [Товарные фиды](../../../docs/PRODUCT-FEEDS.md) | Вариант, валюта и время публикации |
| Проверить доступ | [Карточка покупателя](../../../docs/CUSTOMER-ADMIN-ACCESS.md) | Тип связи и текущая роль |
| Проверить сообщение | [TAMIR Chat](../../../docs/TAMIR-CHAT.md) | Окружение, группа и состояние нужного заказа |

Medusa Dashboard 2.13.6 собирается вместе с backend; рабочий адрес — `/app`.

## Pages

| Код | URL | Назначение |
| --- | --- | --- |
| [routes/tamir-chat/page.tsx](routes/tamir-chat/page.tsx) | `/app/tamir-chat` | Диалоги, операторы, настройки, интеграции и [уведомления о заказах](routes/tamir-chat/order-notifications.tsx) |
| `routes/product-feeds/page.tsx` | `/app/product-feeds` | [Товарные фиды](../../../docs/PRODUCT-FEEDS.md). Отчёт и скачивание XML доступны обоим типам администраторов. Настройки, обновление и откат доступны штатному администратору. |
| `routes/rozetka/page.tsx` | `/app/rozetka` | XML URL/файл, предпросмотр и выбор товаров, редактор, импорт и сохранение URL источника |
| `routes/homepage-banners/page.tsx` | `/app/homepage-banners` | Баннеры: native Medusa UI, редактор в боковой панели, SR/EN, preview, отдельные сохранение и публикация ([инструкция](../../../docs/HOMEPAGE-BANNERS.md)) |
| `routes/reviews/page.tsx` | `/app/reviews` | Модерация отзывов; сервер допускает только настроенного в коде модератора |

Страница импорта использует семантические цвета Medusa, включая редактор и поля в тёмной теме. Стиль находится рядом со страницей. Фото по умолчанию копируются в файловый провайдер магазина. [Инструкция администратора](../../../docs/ROZETKA-ADMIN-IMPORT.md).

## Product Widgets

- `widgets/product-option-translations.tsx`: native SR/EN-переводы названий опций и значений, ручное сохранение и автоперевод пустых полей.
- `widgets/product-option-translation-status.tsx`: индикатор неполных переводов опций в списке товаров.
- `widgets/product-localized-url.tsx`: готовность английского контента, просмотр/изменение EN URL, обработка конфликтов и aliases.
- `lib/option-translations.ts`: общий слой чтения/записи переводов для виджетов.

Переводы категорий редактируются штатным **Manage translations**; отдельного скрытого словаря витрины нет. [Локализация](../../../docs/LOCALIZATION.md).

## Staff and customer access

- [Назначение и привязка](widgets/customer-staff-link.tsx) в карточке покупателя. Проверяйте оба режима и отзыв по [инструкции](../../../docs/CUSTOMER-ADMIN-ACCESS.md).
- [История покупателя](widgets/customer-staff-activity.tsx) и [активность сотрудника](widgets/staff-activity.tsx) используют [общий компонент](components/staff-activity.tsx). У сотрудника виджет доступен в профиле и карточке пользователя.
- [Метки назначений](components/assigned-admin-badge.tsx) различают назначение и ссылку. Список статусов принимает до 100 идентификаторов. Правила доступа задаются [серверной политикой](../utils/staff-access-policy.ts).

## Fractional Values

`decimal/currency-input.tsx` и `decimal/number.ts` поддерживают запятую и точку. Встроенные формы Dashboard адаптируются Vite-преобразованием из `../utils/admin-decimal-vite.ts`; `node_modules` вручную не правится. Версия Medusa закреплена, несовместимые места замены останавливают сборку. [Подробности](../../../docs/ADMIN-DECIMALS.md).

## Verification

Из `backend/`: `npm run build`. Дополнительно проверяйте светлую/тёмную темы, native переводы, ошибки API и права доступа; скрытая кнопка не заменяет серверную авторизацию. [Общие проверки](../../../docs/TESTING.md).

[API](../api/README.md) · [I18n интерфейса](i18n/README.md).
