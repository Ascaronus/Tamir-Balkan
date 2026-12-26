# TAMIR storefront

## Follow a request

Для поиска причины откройте DevTools и определите, есть ли ошибка в исходном HTML или она появилась только после действия. На сервере и в браузере [SDK](src/lib/medusa.ts) использует разные пути.

| Симптом | Первая точка проверки | Следующая проверка |
| --- | --- | --- |
| Неверный язык или редирект | [Входящий запрос](src/proxy.ts) | [Правила адресов](../docs/BROWSER-LANGUAGE.md) |
| Не обновляется список | [Компонент каталога](src/components/store/CatalogClient.tsx) | Параметры и ответ [API каталога](../docs/CATALOG-API.md) |
| Корзина не та после входа | [Состояние корзины](src/components/cart/CartProvider.tsx) | [Порядок восстановления](../docs/CUSTOMER-CART.md) |
| Неверный итог заказа | [Экран оформления](src/components/checkout/CheckoutPageClient.tsx) | [Зависимости и данные](../docs/CHECKOUT.md#implementation-map) |

Next.js 16.4.5 / React 19 / TypeScript / Tailwind CSS 4. Витрина SR/EN обслуживает один рынок Сербии и цены RSD. Шрифт — Manrope через `next/font`, не шаблонный Geist.

## Running

Из корня репозитория установите зависимости через `npm ci` и `npm run deps`, настройте [окружение](../docs/ENVIRONMENT.md), запустите backend и инфраструктуру.

```bash
# Из frontend/
npm run dev
npm test
npm run lint -- --quiet
npm run build
npm start
```

`dev` использует webpack, production — штатную сборку Next. Для проверки production-маршрутов после сборки: `node test-support/verify-localized-routes.mjs`. На VPS используйте [общий деплой](../DEPLOY.md).

## Storefront data flow

Запрос страницы проходит через [proxy.ts](src/proxy.ts). Серверные страницы получают данные из Medusa, а браузерные операции используют в том числе [маршруты Next.js](../docs/HTTP-ROUTES.md). Сессия покупателя и cookie выбора языка решают разные задачи. Публичный адрес /en меняет язык, регион заказов остаётся rs.

Для заголовков и описаний сверяйте [источник Medusa и редактуру витрины](../docs/PRODUCT-SEO.md). Изменение текста в карточке или её пути может отключить редакторский вариант. Для проверки покупки используйте [сквозной сценарий](../docs/CHECKOUT.md).

## Code Map

- `src/proxy.ts`: постоянный редирект `/` → `/rs` с сохранением query, определение локали по пути, перезапись x-tamir-locale и нормализация служебных адресов. Cookie и язык браузера не меняют адрес входа.
- `src/lib/i18n/`: сообщения интерфейса, SR ↔ EN пути и серверная локаль.
- `src/app/rs/page.tsx`, `src/app/en/page.tsx`: главные `/rs` и `/en`; общий контент использует страницу каталога.
- `next.config.ts`: внутренние rewrites `/rs/korpa`, `/rs/nalog` и подстраниц в общие реализации; `/me` — старый адрес.
- `src/app/[countryCode]/`: каталог, товары, корзина, оформление, кабинет и заказ. `en` — язык URL, но аргументы commerce API сохраняют страну `rs`.
- `src/lib/store/`: API каталога, категории, товары, регион и ограничения количества.
- `src/components/i18n/LocalizedLink.tsx`, `useLocalizedRouter.ts`: локализованная навигация. Не подменять обычным Link/router без учёта языка.
- `src/app/feeds/products-rs.xml/route.ts` публикует [сербский фид](../docs/PRODUCT-FEEDS.md) по адресу `/feeds/products-rs.xml` вне локалей SR/EN. Источник XML — Medusa.
- `src/components/store/StoreShell.tsx` объединяет шапку `ShopHeader`, основное содержимое и футер `StoreFooter`. [Контакты в шапке](../docs/SUPPORT-CONTACTS.md) общие для всех страниц витрины. Кнопка мобильного меню остаётся отключённой, пока React не подключит диалог каталога. При добавлении страницы используйте `StoreShell` без вложенного `<main>`.
- `src/components/product/`, `cart/`, `auth/`, `checkout/`, `reviews/`: покупательские сценарии.
- `src/app/sitemap.ts`, `robots.ts`, `src/lib/seo/`: SEO и структурированные данные.
- `tests/`, `test-support/`: автоматические проверки и smoke-проверка production-маршрутов.

Названия товаров, категорий и опций приходят из переводов Medusa; словари интерфейса не заменяют администраторские переводы. Галерея сохраняет пропорции фото, увеличивается при наведении; поле количества блокируется вместе с кнопками при остатке ≤1. Нулевой счётчик отзывов скрыт, пустые звёзды остаются.

См. [маршруты](../docs/BROWSER-LANGUAGE.md), [переводы](../docs/LOCALIZATION.md), [каталог API](../docs/CATALOG-API.md), [адаптивность](../docs/RESPONSIVE-V2.md), [тестирование](../docs/TESTING.md).

Перед изменением Next.js-кода прочитайте [AGENTS.md](AGENTS.md) и релевантную документацию установленной версии в `node_modules/next/dist/docs/`.
