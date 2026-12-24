# HTTP Integration Tests

[13 HTTP-сценариев и смежные проверки](../../../docs/TESTING.md#current-ci-matrix) запускаются отдельно от SQL-тестов и от `npm run test:unit`. Для заказов сверяйте [письмо](order-email.spec.ts), [Telegram](order-telegram.spec.ts) и [очистку гостевого email](guest-cart-email.spec.ts). Реальные внешние каналы проверяйте по [инструкции стенда](../../../docs/STAGING.md).

Jest запускает сценарии Medusa из `*.spec.ts` через `npm run test:integration:http`.
В набор входят проверка `/health`, работа с каталогом и корзиной, права доступа, заказы и
[товарный фид](../../../docs/PRODUCT-FEEDS.md). Полный перечень — в [каталоге тестов](../../../docs/TESTING.md#backend-http-integration-and-scenarios).

Запускайте из `backend/` с установленными зависимостями и изолированной тестовой PostgreSQL.
Перед запуском проверьте [ограничения на подключения](../../../docs/TESTING-RULES.md).

```bash
# Один сценарий фида и гостевой корзины
npm run test:integration:http -- --runTestsByPath integration-tests/http/product-feed.spec.ts

# Весь HTTP-набор
npm run test:integration:http
```

`product-feed.spec.ts` сверяет шесть вариантов с ценами в корзине и проверяет исключение
черновиков и другого канала продаж. Проверки внешних страниц и фото используют фикстуры.
Доступность опубликованного XML и выбор варианта в браузере проверяет [QA на стенде](https://github.com/Ascaronus/Tamir-QA-Automation/pull/59).

Скрипт задаёт `TEST_TYPE=integration:http`. Файлы отбирает [jest.config.js](../../jest.config.js).
[Verify](../../../.github/workflows/verify.yml) запускает этот набор отдельно от Node-тестов в `backend/tests/`.
