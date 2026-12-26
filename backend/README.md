# TAMIR backend

## Follow a business operation

У заказа есть несколько независимых результатов. Для диагностики зафиксируйте одну покупку и проследите её по внутреннему ID.

| Вопрос | Раздел | Что сверить |
| --- | --- | --- |
| Почему запрос отклонён? | [Маршруты](src/api/README.md) | Метод, тип сессии, роль и входные данные |
| Какие данные изменились? | [Схема данных](../docs/DATA-MAP.md) | Объект Medusa и дополнительные записи TAMIR |
| Что произошло после создания заказа? | [Подписчики](src/subscribers/README.md) | Условия запуска письма, очереди и обновления фида |
| Почему действие отложено? | [Фоновые задачи](src/jobs/README.md) | Состояние, время следующей попытки и адрес окружения |
| Где проверить поведение? | [HTTP-набор](integration-tests/http/README.md) | Реальный маршрут и границы подменённых сервисов |

Medusa **2.13.6**, PostgreSQL, Redis, TypeScript. Backend обслуживает обе языковые версии одной витрины; отдельной EN-базы или магазина нет.

## Local Setup

Настройте [backend/.env](../docs/ENVIRONMENT.md), установите зависимости и запустите PostgreSQL/Redis из корня репозитория.

```bash
# Из backend/
npm ci
npx medusa db:migrate
npm run store-locales
npx medusa exec ./src/scripts/setup-reviews.ts
npx medusa exec ./src/scripts/setup-decimal-attributes.ts
npm run dev
```

Админка — `/app`, проверка доступности — `/health`. Для создания администратора используйте `npx medusa user --help` и значения своего локального аккаунта. До покупки настройте регион Сербия/RSD, канал и publishable key, склад, остатки, доставку и payment provider. `seed` и скрипт демонстрационных RSD-цен не предназначены для рабочего ассортимента.

## Production Build and Run

`npm run build` создаёт `.medusa/server`, затем postbuild устанавливает runtime-зависимости и копирует окружение. `npm start` запускает собранный сервер именно из `.medusa/server`, вместе с admin build. Не запускайте `medusa start` из произвольного каталога вместо обёртки. На рабочем сервере оба приложения переключает [deploy-vps.sh](../scripts/deploy-vps.sh); порядок и ограничения — в [DEPLOY.md](../DEPLOY.md).

## Project Extensions

- [Товарные фиды](../docs/PRODUCT-FEEDS.md) — отчёт Medusa, фоновая генерация RSS и публикация последней успешной версии для витрины.
- [API](src/api/README.md): каталог, отзывы, регистрация/восстановление, админский импорт, переводы и адреса.
- [Админка](src/admin/README.md): Rozetka, модерация, переводы опций, статус перевода, английский адрес товара.
- [Скрипты](src/scripts/README.md): подготовка схемы/локалей, импорт, нормализация, диагностика SMTP.
- [Подписчики](src/subscribers/README.md) обрабатывают регистрацию, заказы, события фида и локализацию URL.
- [Фоновые задачи](src/jobs/README.md) обслуживают чат, Telegram и фид. [Workflow hook](src/workflows/README.md) очищает гостевой email при обновлении корзины.
- [HTTP-справочник](../docs/HTTP-ROUTES.md) показывает границы между витриной и Medusa. [Оформление заказа](../docs/CHECKOUT.md) связывает доставку, подтверждение и уведомления.
- `src/utils/` и `src/shared/`: валидация, импорт, SEO/переводы, дробные значения, email/CAPTCHA.
- `tests/`: основной набор регрессий Node; [integration-tests/http](integration-tests/http/README.md): HTTP-сценарии Medusa на Jest, включая фид и корзину.

`medusa-config.ts` подключает стандартные translation/file/fulfillment modules. Фото по умолчанию обслуживает local file provider с публичным адресом `MEDUSA_PUBLIC_BACKEND_URL`; если переменная не задана, в production используется `https://api.tamir.rs/static`. Translation feature включена. Исправления Dashboard применяются Vite-преобразованием при сборке, а не ручным изменением `node_modules`.

Конфигурация cookie сейчас явно задаёт `sameSite: lax`, `secure: false` для совместимости прежнего HTTP-доступа. Эта документация не меняет настройки аутентификации; публичные рабочие адреса используют HTTPS.

[Импорт](../docs/ROZETKA-ADMIN-IMPORT.md) · [Переводы](../docs/LOCALIZATION.md) · [Тесты](../docs/TESTING.md) · [Окружение](../docs/ENVIRONMENT.md).
