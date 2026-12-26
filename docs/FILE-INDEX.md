# Repository File Index

[Оглавление](README.md) · [Архитектура](ARCHITECTURE.md) · [Обновление указателя](MAINTENANCE.md)

В [снимке main](https://github.com/Ascaronus/Tamir-Balkan/tree/781b784d56b6ce6b887670f29eb18fc11301ad68) 721 файл. Для поиска по имени используйте Ctrl+F. Если одно имя встречается несколько раз, проверьте каталог над таблицей.

| Что известно | Как найти нужный файл |
| --- | --- |
| Адрес запроса | Найти метод и путь в [HTTP-справочнике](HTTP-ROUTES.md), затем сравнить обработчики витрины и Medusa |
| Имя компонента | Найти экспорт и его потребителя, затем проверить одноимённые тесты |
| Требование | Открыть [действующие спецификации](#openspec-specifications). Для истории изменения перейти в [архив](#openspec-archive) |
| Название навыка | Найти [правила и материалы](#agent-skills). Для команд изменения спецификаций перейти к [OpenCode](#opencode) |

Для модулей указаны первые экспортируемые имена и пример прямой связи. «Использует этот файл» ведёт к одному из потребителей, включая тесты. «Зависит от» указывает на импортируемый модуль. Прочерк означает, что для строки нет дополнительного ориентира. Для API указаны методы. Подробности см. в [справочнике HTTP](HTTP-ROUTES.md).

- [Storefront routes](#storefront-routes) — 41
- [Storefront components](#storefront-components) — 54
- [Storefront services](#storefront-services) — 60
- [Storefront tests](#storefront-tests) — 53
- [Storefront configuration and assets](#storefront-configuration-and-assets) — 39
- [Admin interface](#admin-interface) — 33
- [Medusa routes](#medusa-routes) — 43
- [Medusa services](#medusa-services) — 60
- [Maintenance scripts](#maintenance-scripts) — 19
- [Backend extensions](#backend-extensions) — 22
- [Backend tests](#backend-tests) — 38
- [Integration tests](#integration-tests) — 16
- [Backend configuration](#backend-configuration) — 17
- [Deployment scripts](#deployment-scripts) — 14
- [Release checks](#release-checks) — 5
- [GitHub Actions](#github-actions) — 3
- [Documentation](#documentation) — 58
- [OpenSpec archive](#openspec-archive) — 64
- [OpenSpec specifications](#openspec-specifications) — 24
- [Agent skills](#agent-skills) — 31
- [OpenCode](#opencode) — 12
- [Repository root](#repository-root) — 15

## Storefront routes

**`frontend/src/app/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`apple-icon.png`](../frontend/src/app/apple-icon.png) | Изображение приложения | — |
| [`error.tsx`](../frontend/src/app/error.tsx) | Экран ошибки | `StoreError` · Зависит от → [`LocaleProvider.tsx`](../frontend/src/components/i18n/LocaleProvider.tsx) |
| [`favicon.ico`](../frontend/src/app/favicon.ico) | Значок вкладки | — |
| [`globals.css`](../frontend/src/app/globals.css) | Стили · app | — |
| [`icon.svg`](../frontend/src/app/icon.svg) | Векторная графика | — |
| [`layout.tsx`](../frontend/src/app/layout.tsx) | Общая разметка раздела app | `generateMetadata, RootLayout` · Зависит от → [`globals.css`](../frontend/src/app/globals.css) |
| [`not-found.tsx`](../frontend/src/app/not-found.tsx) | Страница 404 | `NotFound` · Зависит от → [`LocalizedLink.tsx`](../frontend/src/components/i18n/LocalizedLink.tsx) |
| [`page.tsx`](../frontend/src/app/page.tsx) | Общая главная через каталог · `/` | `Home` · Использует этот файл → [`en/page.tsx`](../frontend/src/app/en/page.tsx) |
| [`robots.ts`](../frontend/src/app/robots.ts) | Директивы поисковым роботам | `robots` · Зависит от → [`seo.ts`](../frontend/src/lib/seo.ts) |
| [`sitemap.ts`](../frontend/src/app/sitemap.ts) | Карта сайта | `dynamic, sitemap` · Зависит от → [`paths.ts`](../frontend/src/lib/i18n/paths.ts) |

**`frontend/src/app/[countryCode]/account/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`layout.tsx`](../frontend/src/app/%5BcountryCode%5D/account/layout.tsx) | Общая разметка раздела account | `metadata, PrivateLayout` |
| [`page.tsx`](../frontend/src/app/%5BcountryCode%5D/account/page.tsx) | Личный кабинет · `/[countryCode]/account` | `dynamic, AccountPage` · Зависит от → [`AccountPageClient.tsx`](../frontend/src/components/auth/AccountPageClient.tsx) |

**`frontend/src/app/[countryCode]/account/forgot-password/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/%5BcountryCode%5D/account/forgot-password/page.tsx) | Восстановление пароля · `/[countryCode]/account/forgot-password` | `dynamic, PasswordResetPage` · Зависит от → [`PasswordResetForm.tsx`](../frontend/src/components/auth/PasswordResetForm.tsx) |

**`frontend/src/app/[countryCode]/account/login/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/%5BcountryCode%5D/account/login/page.tsx) | Вход · `/[countryCode]/account/login` | `dynamic, LoginPage` · Зависит от → [`LoginForm.tsx`](../frontend/src/components/auth/LoginForm.tsx) |

**`frontend/src/app/[countryCode]/account/register/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/%5BcountryCode%5D/account/register/page.tsx) | Регистрация · `/[countryCode]/account/register` | `dynamic, RegisterPage` · Зависит от → [`RegisterForm.tsx`](../frontend/src/components/auth/RegisterForm.tsx) |

**`frontend/src/app/[countryCode]/cart/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`layout.tsx`](../frontend/src/app/%5BcountryCode%5D/cart/layout.tsx) | Общая разметка раздела cart | `metadata, PrivateLayout` |
| [`page.tsx`](../frontend/src/app/%5BcountryCode%5D/cart/page.tsx) | Корзина · `/[countryCode]/cart` | `dynamic, CartPage` · Зависит от → [`CartPageClient.tsx`](../frontend/src/components/cart/CartPageClient.tsx) |

**`frontend/src/app/[countryCode]/catalog/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/%5BcountryCode%5D/catalog/page.tsx) | Каталог · `/[countryCode]/catalog` | `CatalogPage, generateMetadata` · Использует этот файл → [`[categoryHandle]/page.tsx`](../frontend/src/app/%5BcountryCode%5D/catalog/%5BcategoryHandle%5D/page.tsx) |

**`frontend/src/app/[countryCode]/catalog/[categoryHandle]/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/%5BcountryCode%5D/catalog/%5BcategoryHandle%5D/page.tsx) | Категория · `/[countryCode]/catalog/[categoryHandle]` | Зависит от → [`catalog/page.tsx`](../frontend/src/app/%5BcountryCode%5D/catalog/page.tsx) |

**`frontend/src/app/[countryCode]/checkout/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`layout.tsx`](../frontend/src/app/%5BcountryCode%5D/checkout/layout.tsx) | Общая разметка раздела checkout | `metadata, PrivateLayout` |
| [`page.tsx`](../frontend/src/app/%5BcountryCode%5D/checkout/page.tsx) | Оформление · `/[countryCode]/checkout` | `dynamic, CheckoutPage` · Зависит от → [`CheckoutPageClient.tsx`](../frontend/src/components/checkout/CheckoutPageClient.tsx) |

**`frontend/src/app/[countryCode]/order/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`layout.tsx`](../frontend/src/app/%5BcountryCode%5D/order/layout.tsx) | Общая разметка раздела order | `metadata, PrivateLayout` |

**`frontend/src/app/[countryCode]/order/[id]/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/%5BcountryCode%5D/order/%5Bid%5D/page.tsx) | Подтверждение заказа · `/[countryCode]/order/[id]` | `dynamic, OrderPage` · Зависит от → [`OrderConfirmation.tsx`](../frontend/src/components/checkout/OrderConfirmation.tsx) |

**`frontend/src/app/[countryCode]/products/[handle]/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/%5BcountryCode%5D/products/%5Bhandle%5D/page.tsx) | Карточка товара · `/[countryCode]/products/[handle]` | `generateMetadata, dynamic, ProductPage` · Зависит от → [`LocalizedLink.tsx`](../frontend/src/components/i18n/LocalizedLink.tsx) |

**`frontend/src/app/[countryCode]/wishlist/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/%5BcountryCode%5D/wishlist/page.tsx) | Избранное · `/[countryCode]/wishlist` | `dynamic, metadata, Page` · Зависит от → [`StoreShell.tsx`](../frontend/src/components/store/StoreShell.tsx) |

**`frontend/src/app/admin-entry/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/admin-entry/page.tsx) | Переход в админку · `/admin-entry` | `metadata, AdminEntryPage` · Использует этот файл → [`admin-entry/page.tsx`](../frontend/src/app/en/admin-entry/page.tsx) |

**`frontend/src/app/api/auth/login/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../frontend/src/app/api/auth/login/route.ts) | Вход покупателя | `POST` |

**`frontend/src/app/api/auth/logout/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../frontend/src/app/api/auth/logout/route.ts) | Выход покупателя | `POST` |

**`frontend/src/app/api/chat/[...path]/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../frontend/src/app/api/chat/%5B...path%5D/route.ts) | Прокси чата витрины | `GET, POST` |

**`frontend/src/app/api/locale/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../frontend/src/app/api/locale/route.ts) | Запись store_locale для sr или en | `POST` |

**`frontend/src/app/api/medusa/[...path]/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../frontend/src/app/api/medusa/%5B...path%5D/route.ts) | Прокси для маршрутов store | `GET, POST, PUT, PATCH, DELETE` |

**`frontend/src/app/cookies/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/cookies/page.tsx) | Политика cookie · `/cookies` | `generateMetadata, CookiesPage` · Использует этот файл → [`cookies/page.tsx`](../frontend/src/app/en/cookies/page.tsx) |

**`frontend/src/app/en/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/en/page.tsx) | Главная EN · `/en` | Зависит от → [`app/page.tsx`](../frontend/src/app/page.tsx) |

**`frontend/src/app/en/admin-entry/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/en/admin-entry/page.tsx) | Переход в админку · `/en/admin-entry` | Зависит от → [`admin-entry/page.tsx`](../frontend/src/app/admin-entry/page.tsx) |

**`frontend/src/app/en/cookies/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/en/cookies/page.tsx) | Политика cookie · `/en/cookies` | Зависит от → [`cookies/page.tsx`](../frontend/src/app/cookies/page.tsx) |

**`frontend/src/app/en/privacy/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/en/privacy/page.tsx) | Конфиденциальность · `/en/privacy` | Зависит от → [`privacy/page.tsx`](../frontend/src/app/privacy/page.tsx) |

**`frontend/src/app/en/terms/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/en/terms/page.tsx) | Условия магазина · `/en/terms` | Зависит от → [`terms/page.tsx`](../frontend/src/app/terms/page.tsx) |

**`frontend/src/app/feeds/products-rs.xml/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../frontend/src/app/feeds/products-rs.xml/route.ts) | Публичная выдача фида на домене магазина | `GET` |

**`frontend/src/app/privacy/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/privacy/page.tsx) | Конфиденциальность · `/privacy` | `generateMetadata, PrivacyPage` · Использует этот файл → [`privacy/page.tsx`](../frontend/src/app/en/privacy/page.tsx) |

**`frontend/src/app/rs/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/rs/page.tsx) | Главная SR · `/rs` | Зависит от → [`app/page.tsx`](../frontend/src/app/page.tsx) |

**`frontend/src/app/terms/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../frontend/src/app/terms/page.tsx) | Условия магазина · `/terms` | `generateMetadata, TermsPage` · Использует этот файл → [`terms/page.tsx`](../frontend/src/app/en/terms/page.tsx) |

## Storefront components

**`frontend/src/components/auth/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`AccountPageClient.tsx`](../frontend/src/components/auth/AccountPageClient.tsx) | Кабинет, список заказов и повтор покупки | `AccountPageClient` · Использует этот файл → [`account/page.tsx`](../frontend/src/app/%5BcountryCode%5D/account/page.tsx) |
| [`AccountProfileForm.tsx`](../frontend/src/components/auth/AccountProfileForm.tsx) | Редактирование профиля покупателя | `AccountProfileForm` · Использует этот файл → [`AccountPageClient.tsx`](../frontend/src/components/auth/AccountPageClient.tsx) |
| [`AdminEntry.tsx`](../frontend/src/components/auth/AdminEntry.tsx) | Завершение перехода в панель сотрудника | `AdminEntry` · Использует этот файл → [`admin-entry/page.tsx`](../frontend/src/app/admin-entry/page.tsx) |
| [`AdminPanelLink.tsx`](../frontend/src/components/auth/AdminPanelLink.tsx) | Ссылка в панель при наличии прав | `AdminPanelLink` · Использует этот файл → [`ShopHeader.tsx`](../frontend/src/components/store/ShopHeader.tsx) |
| [`AuthProvider.tsx`](../frontend/src/components/auth/AuthProvider.tsx) | Состояние авторизации на витрине | `AuthProvider, useAuth` · Использует этот файл → [`AccountPageClient.tsx`](../frontend/src/components/auth/AccountPageClient.tsx) |
| [`HeaderAccount.tsx`](../frontend/src/components/auth/HeaderAccount.tsx) | Вход и меню покупателя в шапке | `HeaderAccount, HeaderAccountControl` · Использует этот файл → [`ShopHeader.tsx`](../frontend/src/components/store/ShopHeader.tsx) |
| [`LoginDialog.tsx`](../frontend/src/components/auth/LoginDialog.tsx) | Модальное окно входа | `LoginDialog` · Использует этот файл → [`HeaderAccount.tsx`](../frontend/src/components/auth/HeaderAccount.tsx) |
| [`LoginForm.tsx`](../frontend/src/components/auth/LoginForm.tsx) | Учётные данные и отправка формы | `LoginForm` · Использует этот файл → [`login/page.tsx`](../frontend/src/app/%5BcountryCode%5D/account/login/page.tsx) |
| [`OrderHistoryDetails.tsx`](../frontend/src/components/auth/OrderHistoryDetails.tsx) | Содержимое заказа в истории | `OrderHistoryDetails` · Использует этот файл → [`AccountPageClient.tsx`](../frontend/src/components/auth/AccountPageClient.tsx) |
| [`PasswordResetForm.tsx`](../frontend/src/components/auth/PasswordResetForm.tsx) | Смена пароля по коду | `PasswordResetForm` · Использует этот файл → [`forgot-password/page.tsx`](../frontend/src/app/%5BcountryCode%5D/account/forgot-password/page.tsx) |
| [`RegisterForm.tsx`](../frontend/src/components/auth/RegisterForm.tsx) | Регистрация, согласие и ввод кода | `RegisterForm` · Использует этот файл → [`register/page.tsx`](../frontend/src/app/%5BcountryCode%5D/account/register/page.tsx) |

**`frontend/src/components/banners/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`HomepageBanners.tsx`](../frontend/src/components/banners/HomepageBanners.tsx) | Карусель главной страницы | `HomepageBanners` · Использует этот файл → [`catalog/page.tsx`](../frontend/src/app/%5BcountryCode%5D/catalog/page.tsx) |

**`frontend/src/components/cart/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`AddToCartButton.tsx`](../frontend/src/components/cart/AddToCartButton.tsx) | Добавление выбранного варианта | `AddToCartButton` · Зависит от → [`CartProvider.tsx`](../frontend/src/components/cart/CartProvider.tsx) |
| [`AddedToCartDialog.tsx`](../frontend/src/components/cart/AddedToCartDialog.tsx) | Подтверждение добавления товара | `AddedProductDisplay, CartAddition, AddedToCartDialog` · Использует этот файл → [`CartProvider.tsx`](../frontend/src/components/cart/CartProvider.tsx) |
| [`CartLink.tsx`](../frontend/src/components/cart/CartLink.tsx) | Переход к корзине и счётчик | `CartLink` · Использует этот файл → [`CartPreview.tsx`](../frontend/src/components/cart/CartPreview.tsx) |
| [`CartPageClient.tsx`](../frontend/src/components/cart/CartPageClient.tsx) | Позиции, количество и итог корзины | `CartPageClient` · Использует этот файл → [`cart/page.tsx`](../frontend/src/app/%5BcountryCode%5D/cart/page.tsx) |
| [`CartPreview.tsx`](../frontend/src/components/cart/CartPreview.tsx) | Всплывающая корзина | `CartPreview, CartPreviewControl, CartPreviewContents` · Использует этот файл → [`ShopHeader.tsx`](../frontend/src/components/store/ShopHeader.tsx) |
| [`CartProvider.tsx`](../frontend/src/components/cart/CartProvider.tsx) | Общее состояние и операции корзины | `CartProvider, useCart` · Использует этот файл → [`AccountPageClient.tsx`](../frontend/src/components/auth/AccountPageClient.tsx) |
| [`useLocalizedCart.ts`](../frontend/src/components/cart/useLocalizedCart.ts) | Подписи позиций на языке витрины | `useLocalizedCart, useLocalizedCartState` · Использует этот файл → [`CartProvider.tsx`](../frontend/src/components/cart/CartProvider.tsx) |

**`frontend/src/components/chat/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`ChatWidget.tsx`](../frontend/src/components/chat/ChatWidget.tsx) | Окно чата, переписка и вложения | `ChatWidget` · Использует этот файл → [`StoreProviders.tsx`](../frontend/src/components/store/StoreProviders.tsx) |
| [`chat-client.ts`](../frontend/src/components/chat/chat-client.ts) | Запросы чата и проверка вложений | `Conversation, ChatMessage, WidgetConfig` · Использует этот файл → [`tamir-chat.test.mjs`](../frontend/tests/tamir-chat.test.mjs) |
| [`chat.css`](../frontend/src/components/chat/chat.css) | Стили · chat | — |

**`frontend/src/components/checkout/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`CheckoutPageClient.tsx`](../frontend/src/components/checkout/CheckoutPageClient.tsx) | Адрес, тариф и подтверждение покупки | `CheckoutPageClient` · Использует этот файл → [`checkout/page.tsx`](../frontend/src/app/%5BcountryCode%5D/checkout/page.tsx) |
| [`OrderConfirmation.tsx`](../frontend/src/components/checkout/OrderConfirmation.tsx) | Отображение результата покупки | `OrderConfirmation` · Использует этот файл → [`[id]/page.tsx`](../frontend/src/app/%5BcountryCode%5D/order/%5Bid%5D/page.tsx) |

**`frontend/src/components/i18n/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`LanguagePaths.tsx`](../frontend/src/components/i18n/LanguagePaths.tsx) | Адреса текущей страницы на двух языках | `LanguagePaths, useLanguagePaths` · Использует этот файл → [`LanguageSwitcher.tsx`](../frontend/src/components/i18n/LanguageSwitcher.tsx) |
| [`LanguageSwitcher.tsx`](../frontend/src/components/i18n/LanguageSwitcher.tsx) | Выбор языка | `LanguageSwitcher` · Использует этот файл → [`ShopHeader.tsx`](../frontend/src/components/store/ShopHeader.tsx) |
| [`LocaleProvider.tsx`](../frontend/src/components/i18n/LocaleProvider.tsx) | Текущая локаль и словарь | `LocaleProvider, useLocaleContext, useTranslations` · Использует этот файл → [`error.tsx`](../frontend/src/app/error.tsx) |
| [`LocalizedLink.tsx`](../frontend/src/components/i18n/LocalizedLink.tsx) | Ссылка с учётом языка | `LocalizedLink` · Использует этот файл → [`[handle]/page.tsx`](../frontend/src/app/%5BcountryCode%5D/products/%5Bhandle%5D/page.tsx) |
| [`useLocalizedRouter.ts`](../frontend/src/components/i18n/useLocalizedRouter.ts) | Навигация с локалью | `useLocalizedRouter` · Использует этот файл → [`AccountPageClient.tsx`](../frontend/src/components/auth/AccountPageClient.tsx) |

**`frontend/src/components/privacy/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`CookieConsent.tsx`](../frontend/src/components/privacy/CookieConsent.tsx) | Выбор посетителя и запуск аналитики | `CookieSettingsButton, CookieConsent` · Использует этот файл → [`cookies/page.tsx`](../frontend/src/app/cookies/page.tsx) |

**`frontend/src/components/product/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`ProductAttributes.tsx`](../frontend/src/components/product/ProductAttributes.tsx) | Характеристики товара | `ProductAttributes` · Использует этот файл → [`ProductDetails.tsx`](../frontend/src/components/product/ProductDetails.tsx) |
| [`ProductDelivery.tsx`](../frontend/src/components/product/ProductDelivery.tsx) | Оценка доставки на карточке | `ProductDelivery` · Использует этот файл → [`ProductDetails.tsx`](../frontend/src/components/product/ProductDetails.tsx) |
| [`ProductDetails.tsx`](../frontend/src/components/product/ProductDetails.tsx) | Галерея и выбор варианта | `ProductDetails` · Использует этот файл → [`[handle]/page.tsx`](../frontend/src/app/%5BcountryCode%5D/products/%5Bhandle%5D/page.tsx) |
| [`RelatedProducts.tsx`](../frontend/src/components/product/RelatedProducts.tsx) | Похожие товары | `RelatedProducts` · Использует этот файл → [`[handle]/page.tsx`](../frontend/src/app/%5BcountryCode%5D/products/%5Bhandle%5D/page.tsx) |
| [`useImageSwipe.ts`](../frontend/src/components/product/useImageSwipe.ts) | Жесты перелистывания фото | `useImageSwipe` · Использует этот файл → [`ProductDetails.tsx`](../frontend/src/components/product/ProductDetails.tsx) |

**`frontend/src/components/reviews/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`ProductReviews.tsx`](../frontend/src/components/reviews/ProductReviews.tsx) | Просмотр и публикация отзывов | `ProductReviews` · Использует этот файл → [`[handle]/page.tsx`](../frontend/src/app/%5BcountryCode%5D/products/%5Bhandle%5D/page.tsx) |
| [`Stars.tsx`](../frontend/src/components/reviews/Stars.tsx) | Визуальная оценка | `Stars, ReviewIcon, Thumb` · Использует этот файл → [`[handle]/page.tsx`](../frontend/src/app/%5BcountryCode%5D/products/%5Bhandle%5D/page.tsx) |

**`frontend/src/components/security/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`Captcha.tsx`](../frontend/src/components/security/Captcha.tsx) | Проверка Turnstile | `useCaptcha` · Использует этот файл → [`PasswordResetForm.tsx`](../frontend/src/components/auth/PasswordResetForm.tsx) |

**`frontend/src/components/store/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`CatalogClient.tsx`](../frontend/src/components/store/CatalogClient.tsx) | Загрузка каталога, сортировка и пагинация | `CatalogClient` · Использует этот файл → [`catalog/page.tsx`](../frontend/src/app/%5BcountryCode%5D/catalog/page.tsx) |
| [`CatalogFilters.tsx`](../frontend/src/components/store/CatalogFilters.tsx) | Выбор фильтров | `CatalogFilters` · Использует этот файл → [`CatalogClient.tsx`](../frontend/src/components/store/CatalogClient.tsx) |
| [`CategoryNavigation.tsx`](../frontend/src/components/store/CategoryNavigation.tsx) | Переходы между категориями | `CategoryProvider, CategoryNavigation` · Использует этот файл → [`CatalogFilters.tsx`](../frontend/src/components/store/CatalogFilters.tsx) |
| [`ColorSwatch.tsx`](../frontend/src/components/store/ColorSwatch.tsx) | Образец цвета | `ColorSwatch` · Использует этот файл → [`ProductDetails.tsx`](../frontend/src/components/product/ProductDetails.tsx) |
| [`DesignIcon.tsx`](../frontend/src/components/store/DesignIcon.tsx) | Иконки интерфейса | `DesignIcon` · Использует этот файл → [`HeaderAccount.tsx`](../frontend/src/components/auth/HeaderAccount.tsx) |
| [`ProductCard.tsx`](../frontend/src/components/store/ProductCard.tsx) | Плитка товара в списке | `ProductCard` · Использует этот файл → [`RelatedProducts.tsx`](../frontend/src/components/product/RelatedProducts.tsx) |
| [`ProductImage.tsx`](../frontend/src/components/store/ProductImage.tsx) | Отображение изображения | `ProductImage` · Использует этот файл → [`AddedToCartDialog.tsx`](../frontend/src/components/cart/AddedToCartDialog.tsx) |
| [`ShopHeader.tsx`](../frontend/src/components/store/ShopHeader.tsx) | Шапка магазина и контакты | `ShopHeader` · Использует этот файл → [`StoreShell.tsx`](../frontend/src/components/store/StoreShell.tsx) |
| [`ShopSidebar.tsx`](../frontend/src/components/store/ShopSidebar.tsx) | Боковая навигация | `ShopSidebar` · Зависит от → [`LocaleProvider.tsx`](../frontend/src/components/i18n/LocaleProvider.tsx) |
| [`StoreFooter.tsx`](../frontend/src/components/store/StoreFooter.tsx) | Общий подвал | `StoreFooter` · Использует этот файл → [`StoreShell.tsx`](../frontend/src/components/store/StoreShell.tsx) |
| [`StoreProviders.tsx`](../frontend/src/components/store/StoreProviders.tsx) | Общие состояния приложения | `StoreProviders` · Использует этот файл → [`layout.tsx`](../frontend/src/app/layout.tsx) |
| [`StoreShell.tsx`](../frontend/src/components/store/StoreShell.tsx) | Каркас страницы магазина | `StoreShell` · Использует этот файл → [`forgot-password/page.tsx`](../frontend/src/app/%5BcountryCode%5D/account/forgot-password/page.tsx) |

**`frontend/src/components/wishlist/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`FavoriteButton.tsx`](../frontend/src/components/wishlist/FavoriteButton.tsx) | Добавление и удаление избранного | `HeartIcon, FavoriteButton` · Использует этот файл → [`ProductDetails.tsx`](../frontend/src/components/product/ProductDetails.tsx) |
| [`WishlistLink.tsx`](../frontend/src/components/wishlist/WishlistLink.tsx) | Переход к избранному | `WishlistLink` · Использует этот файл → [`ShopHeader.tsx`](../frontend/src/components/store/ShopHeader.tsx) |
| [`WishlistPage.tsx`](../frontend/src/components/wishlist/WishlistPage.tsx) | Список сохранённых товаров | `WishlistPage` · Использует этот файл → [`wishlist/page.tsx`](../frontend/src/app/%5BcountryCode%5D/wishlist/page.tsx) |
| [`WishlistProvider.tsx`](../frontend/src/components/wishlist/WishlistProvider.tsx) | Синхронизация избранного | `WishlistProvider, useWishlist` · Использует этот файл → [`StoreProviders.tsx`](../frontend/src/components/store/StoreProviders.tsx) |

## Storefront services

**`frontend/src/lib/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`dialog-backdrop.ts`](../frontend/src/lib/dialog-backdrop.ts) | Закрытие окна по фону | `trackDialogBackdropPress, dismissDialogFromBackdrop` · Использует этот файл → [`cart-confirmation.test.mjs`](../frontend/tests/cart-confirmation.test.mjs) |
| [`format-money.ts`](../frontend/src/lib/format-money.ts) | Формат денежных сумм | `formatMoney` · Использует этот файл → [`cart-preview.test.mjs`](../frontend/tests/cart-preview.test.mjs) |
| [`guard-headers.ts`](../frontend/src/lib/guard-headers.ts) | Служебные заголовки стенда | `GUARD_SERVICE_HEADER, guardServiceToken, guardServiceHeaders` · Использует этот файл → [`login/route.ts`](../frontend/src/app/api/auth/login/route.ts) |
| [`medusa.ts`](../frontend/src/lib/medusa.ts) | SDK и выбор адреса Medusa | `MEDUSA_BACKEND_URL, sdk` · Использует этот файл → [`[handle]/page.tsx`](../frontend/src/app/%5BcountryCode%5D/products/%5Bhandle%5D/page.tsx) |
| [`product-image.ts`](../frontend/src/lib/product-image.ts) | Адрес изображения | `normalizeImageUrl, getImagesForVariant, getStoreProductImageUrl` · Использует этот файл → [`commerce.test.mjs`](../frontend/tests/commerce.test.mjs) |
| [`seo.ts`](../frontend/src/lib/seo.ts) | Общие метаданные | `SEARCHABLE_HOSTS, ROBOTS_NOINDEX_TAG, PUBLIC_SITE_ORIGIN` · Использует этот файл → [`english-routing.test.mjs`](../frontend/tests/english-routing.test.mjs) |

**`frontend/src/lib/auth/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`auth-client.ts`](../frontend/src/lib/auth/auth-client.ts) | Запросы входа и профиля | `retrieveCustomer, login, RegistrationChallenge` · Использует этот файл → [`AccountProfileForm.tsx`](../frontend/src/components/auth/AccountProfileForm.tsx) |
| [`auth-storage.ts`](../frontend/src/lib/auth/auth-storage.ts) | Синхронизация состояния входа | `clearAuthToken` · Использует этот файл → [`AuthProvider.tsx`](../frontend/src/components/auth/AuthProvider.tsx) |
| [`customer-display-name.ts`](../frontend/src/lib/auth/customer-display-name.ts) | Имя покупателя для шапки | `customerDisplayName` · Использует этот файл → [`header-authentication.test.mjs`](../frontend/tests/header-authentication.test.mjs) |
| [`password-reset-client.ts`](../frontend/src/lib/auth/password-reset-client.ts) | Запрос и подтверждение сброса | `requestPasswordReset, resetPassword` · Использует этот файл → [`PasswordResetForm.tsx`](../frontend/src/components/auth/PasswordResetForm.tsx) |
| [`profile-fields.ts`](../frontend/src/lib/auth/profile-fields.ts) | Валидация профиля | `ProfileFields, profileErrors` · Использует этот файл → [`AccountProfileForm.tsx`](../frontend/src/components/auth/AccountProfileForm.tsx) |
| [`registration-fields.ts`](../frontend/src/lib/auth/registration-fields.ts) | Поля, города и ошибки регистрации | `normalizePhone, formatPhone, registrationCities` · Использует этот файл → [`AccountProfileForm.tsx`](../frontend/src/components/auth/AccountProfileForm.tsx) |
| [`registration-flow.ts`](../frontend/src/lib/auth/registration-flow.ts) | Этапы подтверждения регистрации | `completeRegistration` · Использует этот файл → [`product-reviews.test.mjs`](../frontend/tests/product-reviews.test.mjs) |
| [`session.ts`](../frontend/src/lib/auth/session.ts) | Серверная cookie покупателя | `CUSTOMER_SESSION_COOKIE, isSessionToken, sessionMaxAgeSeconds` · Использует этот файл → [`login/route.ts`](../frontend/src/app/api/auth/login/route.ts) |

**`frontend/src/lib/banners/shared/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`banner-carousel.css`](../frontend/src/lib/banners/shared/banner-carousel.css) | Отображение слайдов | — |
| [`banner-carousel.tsx`](../frontend/src/lib/banners/shared/banner-carousel.tsx) | Отображение слайдов | `swipeDirection, BannerCarousel` · Использует этот файл → [`HomepageBanners.tsx`](../frontend/src/components/banners/HomepageBanners.tsx) |
| [`banner-model.ts`](../frontend/src/lib/banners/shared/banner-model.ts) | Модель баннера | `BannerLocale, BannerText, Banner` · Использует этот файл → [`HomepageBanners.tsx`](../frontend/src/components/banners/HomepageBanners.tsx) |

**`frontend/src/lib/cart/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`cart-client.ts`](../frontend/src/lib/cart/cart-client.ts) | Операции корзины через API | `Cart, CartStockError, getVariantStock` · Использует этот файл → [`AddedToCartDialog.tsx`](../frontend/src/components/cart/AddedToCartDialog.tsx) |
| [`cart-storage.ts`](../frontend/src/lib/cart/cart-storage.ts) | Идентификатор гостевой корзины | `getStoredCartId, setStoredCartId, clearStoredCartId` · Использует этот файл → [`cart-client.ts`](../frontend/src/lib/cart/cart-client.ts) |
| [`display.ts`](../frontend/src/lib/cart/display.ts) | Подписи и отображение корзины | `cartLineTotal, cartProductsTotal, cartLineHref` · Использует этот файл → [`AddedToCartDialog.tsx`](../frontend/src/components/cart/AddedToCartDialog.tsx) |
| [`localized-cart.ts`](../frontend/src/lib/cart/localized-cart.ts) | Локализация позиций | `localizeCart` · Использует этот файл → [`useLocalizedCart.ts`](../frontend/src/components/cart/useLocalizedCart.ts) |
| [`preview-interaction.ts`](../frontend/src/lib/cart/preview-interaction.ts) | Открытие и закрытие мини-корзины | `CartPreviewInteraction, cartPreviewPosition` · Использует этот файл → [`cart-preview.test.mjs`](../frontend/tests/cart-preview.test.mjs) |
| [`reorder.ts`](../frontend/src/lib/cart/reorder.ts) | Перенос позиций предыдущего заказа | `ReorderItem, reorderTargets, applyReorder` · Использует этот файл → [`reorder-import.test.mjs`](../frontend/tests/reorder-import.test.mjs) |
| [`useVariantStock.ts`](../frontend/src/lib/cart/useVariantStock.ts) | Остаток варианта | `useVariantStock` · Использует этот файл → [`CartPageClient.tsx`](../frontend/src/components/cart/CartPageClient.tsx) |

**`frontend/src/lib/checkout/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`apply-customer.ts`](../frontend/src/lib/checkout/apply-customer.ts) | Подстановка данных аккаунта | `CheckoutFormValues, normalizeCountryCode, customerHasSavedAddressRecord` · Использует этот файл → [`AccountProfileForm.tsx`](../frontend/src/components/auth/AccountProfileForm.tsx) |
| [`checkout-client.ts`](../frontend/src/lib/checkout/checkout-client.ts) | Доставка, платежи и завершение корзины | `listShippingOptions, setCartAddresses, setShippingMethod` · Использует этот файл → [`CheckoutPageClient.tsx`](../frontend/src/components/checkout/CheckoutPageClient.tsx) |
| [`checkout-fields.ts`](../frontend/src/lib/checkout/checkout-fields.ts) | Валидация оформления | `CheckoutFields, checkoutErrors` · Использует этот файл → [`CheckoutPageClient.tsx`](../frontend/src/components/checkout/CheckoutPageClient.tsx) |
| [`receipt.ts`](../frontend/src/lib/checkout/receipt.ts) | Квитанции в пределах вкладки | `OrderReceipt, saveReceipt, readReceipt` · Использует этот файл → [`CheckoutPageClient.tsx`](../frontend/src/components/checkout/CheckoutPageClient.tsx) |
| [`shipping-method-name.ts`](../frontend/src/lib/checkout/shipping-method-name.ts) | Название тарифа | `shippingMethodName` · Использует этот файл → [`checkout-fields.test.mjs`](../frontend/tests/checkout-fields.test.mjs) |

**`frontend/src/lib/geo/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`geo-country.ts`](../frontend/src/lib/geo/geo-country.ts) | Определение страны | `normalizeCountryCode, getGeoCountryFromHeaders, geoCountryToCatalogPath` |

**`frontend/src/lib/i18n/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`config.ts`](../frontend/src/lib/i18n/config.ts) | Набор локалей | `LOCALE_COOKIE, locales, Locale` · Использует этот файл → [`browser-locale.test.mjs`](../frontend/tests/browser-locale.test.mjs) |
| [`content.ts`](../frontend/src/lib/i18n/content.ts) | Локализованное содержимое | `localizedText, optionLabel` · Использует этот файл → [`commerce.test.mjs`](../frontend/tests/commerce.test.mjs) |
| [`locale-scroll.ts`](../frontend/src/lib/i18n/locale-scroll.ts) | Прокрутка при смене языка | `navigateWithLocaleScroll, restoreLocaleScroll` · Использует этот файл → [`LanguageSwitcher.tsx`](../frontend/src/components/i18n/LanguageSwitcher.tsx) |
| [`messages.ts`](../frontend/src/lib/i18n/messages.ts) | Загрузка словаря | `Messages, getMessages` · Использует этот файл → [`layout.tsx`](../frontend/src/app/layout.tsx) |
| [`paths.ts`](../frontend/src/lib/i18n/paths.ts) | Адреса страниц по локали | `internalStorePath, localizedPath, productHandle` · Использует этот файл → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`server.ts`](../frontend/src/lib/i18n/server.ts) | Локаль серверного рендера | `getLocale, getTranslations` · Использует этот файл → [`cart/page.tsx`](../frontend/src/app/%5BcountryCode%5D/cart/page.tsx) |
| [`translator.ts`](../frontend/src/lib/i18n/translator.ts) | Подстановка переводов | `TranslateFn, createTranslator` · Использует этот файл → [`cart-decrease-stock.test.mjs`](../frontend/tests/cart-decrease-stock.test.mjs) |

**`frontend/src/lib/legal/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`content.ts`](../frontend/src/lib/legal/content.ts) | Юридические тексты | `terms, cookiePolicy, privacyPolicy` · Использует этот файл → [`cookies/page.tsx`](../frontend/src/app/cookies/page.tsx) |
| [`seller.ts`](../frontend/src/lib/legal/seller.ts) | Сведения о продавце | `getSeller` |

**`frontend/src/lib/privacy/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`consent.ts`](../frontend/src/lib/privacy/consent.ts) | Согласие, GA4 и мобильные контейнеры | `CONSENT_COOKIE, CONSENT_EVENT, CONSENT_SYNC` · Использует этот файл → [`CookieConsent.tsx`](../frontend/src/components/privacy/CookieConsent.tsx) |

**`frontend/src/lib/reviews/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`client.ts`](../frontend/src/lib/reviews/client.ts) | Действия с отзывами | `Review, ReviewList, Summary` · Использует этот файл → [`PasswordResetForm.tsx`](../frontend/src/components/auth/PasswordResetForm.tsx) |
| [`rating.ts`](../frontend/src/lib/reviews/rating.ts) | Расчёт оценки | `displayRating, starFill, reviewCollapsed` · Использует этот файл → [`ProductReviews.tsx`](../frontend/src/components/reviews/ProductReviews.tsx) |
| [`server.ts`](../frontend/src/lib/reviews/server.ts) | Чтение отзывов на сервере | `reviewSummaries, productReviews` · Использует этот файл → [`catalog/page.tsx`](../frontend/src/app/%5BcountryCode%5D/catalog/page.tsx) |

**`frontend/src/lib/seo/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`catalog.ts`](../frontend/src/lib/seo/catalog.ts) | Метаданные каталога | `categoryMetaDescription, categoryIntroParagraphs, CategoryJsonLdInput` · Использует этот файл → [`seo.test.mjs`](../frontend/tests/seo.test.mjs) |
| [`description.ts`](../frontend/src/lib/seo/description.ts) | Текст описания для поиска | `sentenceDescription, productMetaDescription` · Использует этот файл → [`english-routing.test.mjs`](../frontend/tests/english-routing.test.mjs) |
| [`editorial-data.ts`](../frontend/src/lib/seo/editorial-data.ts) | Редакторские тексты | `editorialData` · Использует этот файл → [`editorial.test.mjs`](../frontend/tests/editorial.test.mjs) |
| [`editorial.ts`](../frontend/src/lib/seo/editorial.ts) | Выбор редакторского варианта | `sourceHash, reviewedCopy` · Использует этот файл → [`editorial.test.mjs`](../frontend/tests/editorial.test.mjs) |
| [`product.ts`](../frontend/src/lib/seo/product.ts) | Структурированные данные товара | `productBrand, validGtin, productJsonLd` · Использует этот файл → [`[handle]/page.tsx`](../frontend/src/app/%5BcountryCode%5D/products/%5Bhandle%5D/page.tsx) |

**`frontend/src/lib/store/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`banners.ts`](../frontend/src/lib/store/banners.ts) | Получение баннеров | `homepageBanners` · Использует этот файл → [`catalog/page.tsx`](../frontend/src/app/%5BcountryCode%5D/catalog/page.tsx) |
| [`catalog.ts`](../frontend/src/lib/store/catalog.ts) | Выборка и параметры каталога | `catalogSorts, CatalogSort, Facet` · Использует этот файл → [`catalog/page.tsx`](../frontend/src/app/%5BcountryCode%5D/catalog/page.tsx) |
| [`categories.ts`](../frontend/src/lib/store/categories.ts) | Дерево категорий | Использует этот файл → [`catalog/page.tsx`](../frontend/src/app/%5BcountryCode%5D/catalog/page.tsx) |
| [`category-url.ts`](../frontend/src/lib/store/category-url.ts) | Адрес категории | `categoryHandle, categoryPath, matchesCategoryHandle` · Использует этот файл → [`seo.test.mjs`](../frontend/tests/seo.test.mjs) |
| [`commerce.ts`](../frontend/src/lib/store/commerce.ts) | Варианты, цены и доступность | `stockLimit, canPurchase, stableItems` · Использует этот файл → [`commerce.test.mjs`](../frontend/tests/commerce.test.mjs) |
| [`fetch-timeout.ts`](../frontend/src/lib/store/fetch-timeout.ts) | Ограничение времени запроса | `STORE_FETCH_TIMEOUT_MS, TimedSignal, timedSignal` · Использует этот файл → [`catalog-translations.test.mjs`](../frontend/tests/catalog-translations.test.mjs) |
| [`home-redirect.ts`](../frontend/src/lib/store/home-redirect.ts) | Перенаправление главной | `getHomeRedirectPath` |
| [`product-delivery.ts`](../frontend/src/lib/store/product-delivery.ts) | Расчёт доступной доставки | `DeliveryOption, ProductDelivery, getProductDelivery` · Использует этот файл → [`[handle]/page.tsx`](../frontend/src/app/%5BcountryCode%5D/products/%5Bhandle%5D/page.tsx) |
| [`products.ts`](../frontend/src/lib/store/products.ts) | Чтение карточек | `listProductsByCountry` · Использует этот файл → [`catalog/page.tsx`](../frontend/src/app/%5BcountryCode%5D/catalog/page.tsx) |
| [`regions.ts`](../frontend/src/lib/store/regions.ts) | Выбор региона магазина | `listRegions, getRegionByCountry` · Использует этот файл → [`catalog/page.tsx`](../frontend/src/app/%5BcountryCode%5D/catalog/page.tsx) |
| [`search-params.ts`](../frontend/src/lib/store/search-params.ts) | Разбор параметров адреса | `CatalogQuery, queryText, normalizeCatalogQuery` · Использует этот файл → [`reorder-import.test.mjs`](../frontend/tests/reorder-import.test.mjs) |
| [`wishlist-state.ts`](../frontend/src/lib/store/wishlist-state.ts) | Состояние избранного | `WishlistSnapshot, WishlistApi, WishlistState` · Использует этот файл → [`wishlist.test.mjs`](../frontend/tests/wishlist.test.mjs) |

## Storefront tests

**`frontend/tests/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`account-recovery.test.mjs`](../frontend/tests/account-recovery.test.mjs) | Логика восстановления пароля (запросы, коды) | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`admin-option-translations.test.mjs`](../frontend/tests/admin-option-translations.test.mjs) | Перевод опций в admin-маршруте | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`admin-panel-link.test.mjs`](../frontend/tests/admin-panel-link.test.mjs) | Показ ссылки Medusa после подтверждения прав и переход в нужное окружение | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`banner-admin.test.mjs`](../frontend/tests/banner-admin.test.mjs) | Баннеры в админке: превью несохранённой формы без публикации, Save Draft, публикация только с подтверждением | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`banner-carousel.test.mjs`](../frontend/tests/banner-carousel.test.mjs) | Герой-карусель: неизменяемость общего источника превью, цикличность ротации, пауза (hover/focus/скрытая вкладка/reduced motion/autoplay off), свайп, индикаторы,… | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`banner-device-preview.test.mjs`](../frontend/tests/banner-device-preview.test.mjs) | Превью баннера в админке (`device-preview.tsx`): storefront-отступы по выбранной ширине устройства (320…2560), вписывание превью в узкий viewport админки без… | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`browser-locale.test.mjs`](../frontend/tests/browser-locale.test.mjs) | Выбор локали по cookie/Accept-Language | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`cart-client.test.mjs`](../frontend/tests/cart-client.test.mjs) | completed checkout clears storage and notifies the persistent cart provider | — |
| [`cart-confirmation.test.mjs`](../frontend/tests/cart-confirmation.test.mjs) | Сборка receipt подтверждения, «Ukupno» | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`cart-decrease-stock.test.mjs`](../frontend/tests/cart-decrease-stock.test.mjs) | Кнопка «минус» в корзине: при любой исходной quantity и остатке отправляется валидная новая quantity, при единице кнопка блокируется, позиции не удаляются,… | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`cart-preview.test.mjs`](../frontend/tests/cart-preview.test.mjs) | Превью корзины по наведению: задержки и отмена случайного hover, позиция внутри узкого вьюпорта, суммы без пересчёта скидок, тач не открывает | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`cart-remove.test.mjs`](../frontend/tests/cart-remove.test.mjs) | Удаление строки корзины: локализованная подпись кнопки, декоративная иконка (`aria-hidden`), удаление правильной позиции | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`catalog-pagination.test.mjs`](../frontend/tests/catalog-pagination.test.mjs) | Границы страниц и параметры URL | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`catalog-translations.test.mjs`](../frontend/tests/catalog-translations.test.mjs) | Сопоставление переводов при поиске + рендер `CatalogFilters` с реальными en/sr-строками витрины (заголовок, legend, кнопки, labels диалога), параллельно… | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`catalog-ui.test.mjs`](../frontend/tests/catalog-ui.test.mjs) | localized khaki and burgundy retain the same swatches as English in every shared color control | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`checkout-fields.test.mjs`](../frontend/tests/checkout-fields.test.mjs) | Нормализация checkout/profile-полей | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`commerce.test.mjs`](../frontend/tests/commerce.test.mjs) | Цены, product-mapper, схема, варианты, поля | Зависит от → [`rozetka.ts`](../backend/src/utils/rozetka.ts) |
| [`cookie-consent.test.mjs`](../frontend/tests/cookie-consent.test.mjs) | Согласие, отзыв и выбор мобильного потока аналитики | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`customer-cart.test.mjs`](../frontend/tests/customer-cart.test.mjs) | Аккаунтная корзина: вход/выход/повторный вход возвращают сохранённые позиции без хранения приватного ID корзины | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`dialog-backdrop.test.mjs`](../frontend/tests/dialog-backdrop.test.mjs) | Закрытие необязательных диалогов кликом по подложке | Зависит от → [`dialog-backdrop.ts`](../frontend/src/lib/dialog-backdrop.ts) |
| [`editorial.test.mjs`](../frontend/tests/editorial.test.mjs) | Проверка пути, языка, контрольной суммы, уникальности и отключения устаревшего варианта | Зависит от → [`editorial-data.ts`](../frontend/src/lib/seo/editorial-data.ts) |
| [`english-routing.test.mjs`](../frontend/tests/english-routing.test.mjs) | Канонический вид `/en`/`rs`-ссылок | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`header-authentication.test.mjs`](../frontend/tests/header-authentication.test.mjs) | Шапка авторизации: одна авторизационная заявка при повторных отправках, имя пользователя, обрезка длинного имени, `Escape` и нативная модальная фокус-капсула | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`locale-scroll.test.mjs`](../frontend/tests/locale-scroll.test.mjs) | Позиция скролла при смене локали: ожидание layout, очистка эффекта, отсутствие прыжка на чужих страницах и при истёкшем сторадже | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`localized-cart.test.mjs`](../frontend/tests/localized-cart.test.mjs) | Локализованные URL корзины | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`order-history.test.mjs`](../frontend/tests/order-history.test.mjs) | Маппинг истории заказов | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`password-reset-captcha.test.mjs`](../frontend/tests/password-reset-captcha.test.mjs) | Отказ CAPTCHA блокирует отправку кода восстановления, разрешённый QA-запрос проходит отдельно | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`product-attributes.test.mjs`](../frontend/tests/product-attributes.test.mjs) | Атрибуты + next-intl на реальных en/sr-сообщениях | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`product-card-colors.test.mjs`](../frontend/tests/product-card-colors.test.mjs) | Цвета карточки и фильтрация | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`product-delivery.test.mjs`](../frontend/tests/product-delivery.test.mjs) | Доставка на карточке товара без корзины: живая конфигурация, безопасная деградация при отказе | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`product-feed.test.mjs`](../frontend/tests/product-feed.test.mjs) | Публичный XML не зависит от локали и cookie. При сбое, редиректе или неполном файле ответ 503 скрывает ошибку источника | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`product-gallery-swipe.test.mjs`](../frontend/tests/product-gallery-swipe.test.mjs) | Свайпы основной и увеличенной фотографии в SR/EN, границы списка, tap/keyboard, вертикальные и отменённые жесты, multi-touch, смена варианта | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`product-reviews.test.mjs`](../frontend/tests/product-reviews.test.mjs) | Отзывы, модерационные слова | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`product-schema.test.mjs`](../frontend/tests/product-schema.test.mjs) | Product JSON-LD/schema | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`profile-fields.test.mjs`](../frontend/tests/profile-fields.test.mjs) | Валидация profile-полей | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`registration-activation.test.mjs`](../frontend/tests/registration-activation.test.mjs) | Активация и сессия после кода | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`registration-cleanup.test.mjs`](../frontend/tests/registration-cleanup.test.mjs) | Очистка незавершённой регистрации | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`registration-code-ui.test.mjs`](../frontend/tests/registration-code-ui.test.mjs) | signup waits for code, shows prominent spam reminder and cooldown, then activates and redirects | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`registration-fields.test.mjs`](../frontend/tests/registration-fields.test.mjs) | Поля регистрации и кода | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`registration.test.mjs`](../frontend/tests/registration.test.mjs) | Логика flow регистрации | Зависит от → [`registration-flow.ts`](../frontend/src/lib/auth/registration-flow.ts) |
| [`reorder-import.test.mjs`](../frontend/tests/reorder-import.test.mjs) | Переупорядочивание импорта, native option values | Зависит от → [`import-scope.ts`](../backend/src/utils/import-scope.ts) |
| [`review-collapse.test.mjs`](../frontend/tests/review-collapse.test.mjs) | UI-складывание списка отзывов | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`review-regressions.test.mjs`](../frontend/tests/review-regressions.test.mjs) | Регрессии: review-query, модерация, список, телефон, schema | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`security-headers.test.mjs`](../frontend/tests/security-headers.test.mjs) | production responses carry the full set of security headers | Зависит от → [`next.config.ts`](../frontend/next.config.ts) |
| [`seo.test.mjs`](../frontend/tests/seo.test.mjs) | structured data cannot close the script element | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`shipping-method-name.test.mjs`](../frontend/tests/shipping-method-name.test.mjs) | Названия служб доставки в языке витрины (sr↔en в обе стороны), кастомные имена сохраняются, пустые значения → дефолт | Зависит от → [`shipping-method-name.ts`](../frontend/src/lib/checkout/shipping-method-name.ts) |
| [`stable-updates.test.mjs`](../frontend/tests/stable-updates.test.mjs) | Стабильные обновления: удаление из wishlist/корзины без перезагрузки каталога, догрузка только новых товаров, отброс поздних ответов при смене аккаунта/локали | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`store-fetch-cache.test.mjs`](../frontend/tests/store-fetch-cache.test.mjs) | `revalidate` 60 с для регионов/категорий и 300 с для баннеров, локаль категории в query `?locale=` вместо заголовка (PR #70) | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`store-fetch-timeout.test.mjs`](../frontend/tests/store-fetch-timeout.test.mjs) | Единый дедлайн `timedSignal` для store-фетчей, `TimeoutError` по истечении, ретрансляция внешнего abort, aborted-вызывающий не начинает запрос (PR #69) | Зависит от → [`fetch-timeout.ts`](../frontend/src/lib/store/fetch-timeout.ts) |
| [`store-header.test.mjs`](../frontend/tests/store-header.test.mjs) | TB-75. На главной и внутренних маршрутах SR и EN показывается один блок с локализованной подписью, телефоном и тремя ссылками на мессенджеры. | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`tamir-chat.test.mjs`](../frontend/tests/tamir-chat.test.mjs) | Чат через frontend BFF: гостевой session за reverse proxy с настроенным публичным origin, отказ чужим/`null`/внутренним origin и при подделанных… | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`variant-stock.test.mjs`](../frontend/tests/variant-stock.test.mjs) | Хук остатков варианта: поздние (stale) ответы отбрасываются, обновление по фокусу окна, при сбое запроса остатки не выдумываются (не подставляется ноль) | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |
| [`wishlist.test.mjs`](../frontend/tests/wishlist.test.mjs) | Состояние wishlists: одна загрузка и синхронизация подписчиков, защита от двойного клика, сохранность сердечка при сбое сохранения, гость → существующий login и… | Зависит от → [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) |

## Storefront configuration and assets

**`frontend/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`.env.example`](../frontend/.env.example) | Образец переменных окружения | — |
| [`.gitignore`](../frontend/.gitignore) | Локальные файлы вне Git | — |
| [`AGENTS.md`](../frontend/AGENTS.md) | This is NOT the Next.js you know | — |
| [`CLAUDE.md`](../frontend/CLAUDE.md) | Описание раздела | — |
| [`README.md`](../frontend/README.md) | TAMIR storefront | — |
| [`eslint.config.mjs`](../frontend/eslint.config.mjs) | Правила проверки кода | — |
| [`next.config.ts`](../frontend/next.config.ts) | Параметры сборки и маршруты Next.js | Использует этот файл → [`security-headers.test.mjs`](../frontend/tests/security-headers.test.mjs) |
| [`package-lock.json`](../frontend/package-lock.json) | Закреплённые версии зависимостей | — |
| [`package.json`](../frontend/package.json) | Зависимости и команды npm | — |
| [`postcss.config.mjs`](../frontend/postcss.config.mjs) | Сборка стилей | — |
| [`tsconfig.json`](../frontend/tsconfig.json) | Настройки компиляции TypeScript | — |

**`frontend/public/`**

| Файл | Назначение |
| --- | --- |
| [`log.png`](../frontend/public/log.png) | Изображение приложения |
| [`tamir-logo.png`](../frontend/public/tamir-logo.png) | Изображение приложения |

**`frontend/public/design/`**

| Файл | Назначение |
| --- | --- |
| [`bag.svg`](../frontend/public/design/bag.svg) | Векторная графика |
| [`close.svg`](../frontend/public/design/close.svg) | Векторная графика |
| [`down.svg`](../frontend/public/design/down.svg) | Векторная графика |
| [`downvote.svg`](../frontend/public/design/downvote.svg) | Векторная графика |
| [`filter.svg`](../frontend/public/design/filter.svg) | Векторная графика |
| [`mail.svg`](../frontend/public/design/mail.svg) | Векторная графика |
| [`menu.svg`](../frontend/public/design/menu.svg) | Векторная графика |
| [`search.svg`](../frontend/public/design/search.svg) | Векторная графика |
| [`star.svg`](../frontend/public/design/star.svg) | Векторная графика |
| [`tamir-family-winter.webp`](../frontend/public/design/tamir-family-winter.webp) | Иллюстрация витрины |
| [`telegram.svg`](../frontend/public/design/telegram.svg) | Векторная графика |
| [`upvote.svg`](../frontend/public/design/upvote.svg) | Векторная графика |
| [`user.svg`](../frontend/public/design/user.svg) | Векторная графика |
| [`viber.svg`](../frontend/public/design/viber.svg) | Векторная графика |
| [`whatsapp.svg`](../frontend/public/design/whatsapp.svg) | Векторная графика |

**`frontend/public/design/wishlist/`**

| Файл | Назначение |
| --- | --- |
| [`heart-filled.svg`](../frontend/public/design/wishlist/heart-filled.svg) | Векторная графика |
| [`heart-outline.svg`](../frontend/public/design/wishlist/heart-outline.svg) | Векторная графика |

**`frontend/public/icons/cart/`**

| Файл | Назначение |
| --- | --- |
| [`close.svg`](../frontend/public/icons/cart/close.svg) | Векторная графика |
| [`success.svg`](../frontend/public/icons/cart/success.svg) | Векторная графика |

**`frontend/src/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`proxy.ts`](../frontend/src/proxy.ts) | Маршрутизация и локаль входящего запроса | `proxy, config` · Зависит от → [`paths.ts`](../frontend/src/lib/i18n/paths.ts) |

**`frontend/src/messages/`**

| Файл | Назначение |
| --- | --- |
| [`en.json`](../frontend/src/messages/en.json) | Английские подписи витрины |
| [`sr.json`](../frontend/src/messages/sr.json) | Сербские подписи витрины |

**`frontend/test-support/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) | Окружение тестов компонентов | `load, hooks, find` · Использует этот файл → [`account-recovery.test.mjs`](../frontend/tests/account-recovery.test.mjs) |
| [`register.mjs`](../frontend/test-support/register.mjs) | Подключение загрузчика тестов | — |
| [`typescript-loader.mjs`](../frontend/test-support/typescript-loader.mjs) | Загрузка TypeScript для Node | `load, resolve` |
| [`verify-localized-routes.mjs`](../frontend/test-support/verify-localized-routes.mjs) | Контроль маршрутов собранной витрины | — |

## Admin interface

**`backend/src/admin/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`README.md`](../backend/src/admin/README.md) | TAMIR Admin Extensions | — |
| [`tsconfig.json`](../backend/src/admin/tsconfig.json) | Настройки компиляции TypeScript | — |
| [`vite-env.d.ts`](../backend/src/admin/vite-env.d.ts) | Типы Vite | — |

**`backend/src/admin/assets/`**

| Файл | Назначение |
| --- | --- |
| [`OFL-Manrope.txt`](../backend/src/admin/assets/OFL-Manrope.txt) | Лицензия |
| [`manrope-latin-ext.woff2`](../backend/src/admin/assets/manrope-latin-ext.woff2) | Шрифт панели |
| [`manrope-latin.woff2`](../backend/src/admin/assets/manrope-latin.woff2) | Шрифт панели |

**`backend/src/admin/components/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`assigned-admin-badge.tsx`](../backend/src/admin/components/assigned-admin-badge.tsx) | Индикатор назначения | `BadgeScope, BadgeEmail, DetailEmail` · Зависит от → [`staff-role.tsx`](../backend/src/admin/components/staff-role.tsx) |
| [`staff-activity.tsx`](../backend/src/admin/components/staff-activity.tsx) | Просмотр журнала | `StaffActivity` · Использует этот файл → [`customer-staff-activity.tsx`](../backend/src/admin/widgets/customer-staff-activity.tsx) |
| [`staff-role.tsx`](../backend/src/admin/components/staff-role.tsx) | Права сотрудника | `useStaffViewer, useAppointedStaff, StaffBoundary` · Использует этот файл → [`assigned-admin-badge.tsx`](../backend/src/admin/components/assigned-admin-badge.tsx) |

**`backend/src/admin/decimal/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`currency-input.tsx`](../backend/src/admin/decimal/currency-input.tsx) | Ввод дробных значений | `LegacyDecimalInput` · Зависит от → [`number.ts`](../backend/src/admin/decimal/number.ts) |
| [`number.ts`](../backend/src/admin/decimal/number.ts) | Разбор чисел в панели | `parseDecimal, optionalDecimal, nullableDecimal` · Использует этот файл → [`admin-decimals.test.cjs`](../backend/tests/admin-decimals.test.cjs) |
| [`vendor.d.ts`](../backend/src/admin/decimal/vendor.d.ts) | Типы подключаемых модулей | — |

**`backend/src/admin/i18n/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`README.md`](../backend/src/admin/i18n/README.md) | Admin UI I18n | — |
| [`index.ts`](../backend/src/admin/i18n/index.ts) | Точка расширения переводов панели | — |

**`backend/src/admin/lib/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`option-translations.ts`](../backend/src/admin/lib/option-translations.ts) | Работа с переводами опций в панели | Использует этот файл → [`product-option-translation-status.tsx`](../backend/src/admin/widgets/product-option-translation-status.tsx) |

**`backend/src/admin/routes/homepage-banners/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`banners.css`](../backend/src/admin/routes/homepage-banners/banners.css) | Стили · homepage-banners | — |
| [`device-preview.tsx`](../backend/src/admin/routes/homepage-banners/device-preview.tsx) | Предпросмотр баннера на устройствах | `previewGutter, DevicePreview` · Использует этот файл → [`homepage-banners/page.tsx`](../backend/src/admin/routes/homepage-banners/page.tsx) |
| [`page.tsx`](../backend/src/admin/routes/homepage-banners/page.tsx) | Управление каруселью | `sameBannerContent, HomepageBanners, config` · Зависит от → [`banners.css`](../backend/src/admin/routes/homepage-banners/banners.css) |

**`backend/src/admin/routes/product-feeds/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`feed.css`](../backend/src/admin/routes/product-feeds/feed.css) | Стили · product-feeds | — |
| [`page.tsx`](../backend/src/admin/routes/product-feeds/page.tsx) | Публикации и диагностика XML | `ProductFeeds, config` · Зависит от → [`feed.css`](../backend/src/admin/routes/product-feeds/feed.css) |

**`backend/src/admin/routes/reviews/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../backend/src/admin/routes/reviews/page.tsx) | Панель модерации | `ReviewsPage, config` |

**`backend/src/admin/routes/rozetka/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`page.tsx`](../backend/src/admin/routes/rozetka/page.tsx) | Импорт товаров | `RozetkaImportPage, config` · Зависит от → [`rozetka.css`](../backend/src/admin/routes/rozetka/rozetka.css) |
| [`rozetka.css`](../backend/src/admin/routes/rozetka/rozetka.css) | Стили · rozetka | — |

**`backend/src/admin/routes/tamir-chat/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`chat-admin.css`](../backend/src/admin/routes/tamir-chat/chat-admin.css) | Стили · tamir-chat | — |
| [`order-notifications.tsx`](../backend/src/admin/routes/tamir-chat/order-notifications.tsx) | Настройки уведомлений о заказах | `OrderNotifications` · Использует этот файл → [`settings.tsx`](../backend/src/admin/routes/tamir-chat/settings.tsx) |
| [`page.tsx`](../backend/src/admin/routes/tamir-chat/page.tsx) | Диалоги операторов | `TamirChat, config` · Зависит от → [`chat-admin.css`](../backend/src/admin/routes/tamir-chat/chat-admin.css) |
| [`settings.tsx`](../backend/src/admin/routes/tamir-chat/settings.tsx) | Настройки чата | `request, Toggle, Choice` · Использует этот файл → [`tamir-chat/page.tsx`](../backend/src/admin/routes/tamir-chat/page.tsx) |

**`backend/src/admin/widgets/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`customer-staff-activity.tsx`](../backend/src/admin/widgets/customer-staff-activity.tsx) | Действия в карточке покупателя | `CustomerActivity, config` · Зависит от → [`staff-activity.tsx`](../backend/src/admin/components/staff-activity.tsx) |
| [`customer-staff-link.tsx`](../backend/src/admin/widgets/customer-staff-link.tsx) | Доступ покупателя в панель | `CustomerStaffLink, config` |
| [`product-localized-url.tsx`](../backend/src/admin/widgets/product-localized-url.tsx) | Управление адресами товара | `ProductLocalizedUrl, config` |
| [`product-option-translation-status.tsx`](../backend/src/admin/widgets/product-option-translation-status.tsx) | Состояние перевода опций | `ProductOptionTranslationStatus, config` · Зависит от → [`option-translations.ts`](../backend/src/admin/lib/option-translations.ts) |
| [`product-option-translations.tsx`](../backend/src/admin/widgets/product-option-translations.tsx) | Редактор перевода опций | `ProductOptionTranslations, config` · Зависит от → [`option-translations.ts`](../backend/src/admin/lib/option-translations.ts) |
| [`staff-activity.tsx`](../backend/src/admin/widgets/staff-activity.tsx) | Действия сотрудника | `UserActivity, config` · Зависит от → [`staff-activity.tsx`](../backend/src/admin/components/staff-activity.tsx) |

## Medusa routes

**`backend/src/api/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`README.md`](../backend/src/api/README.md) | TAMIR Custom API | — |
| [`guard.ts`](../backend/src/api/guard.ts) | Парольный доступ на стенд | `GUARD_COOKIE_NAME, guardEnabled, clientIpForGuard` · Использует этот файл → [`password-guard.test.cjs`](../backend/tests/password-guard.test.cjs) |
| [`middlewares.ts`](../backend/src/api/middlewares.ts) | Обработчики до выполнения маршрутов | Зависит от → [`guard.ts`](../backend/src/api/guard.ts) |

**`backend/src/api/admin/assigned-admin-badges/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/assigned-admin-badges/route.ts) | Статусы назначений и связей для списка покупателей или сотрудников. До 100 ID за запрос | `GET` |

**`backend/src/api/admin/custom/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/custom/route.ts) | Технический ответ | `GET` |

**`backend/src/api/admin/customers/[id]/staff-link/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/customers/%5Bid%5D/staff-link/route.ts) | Просмотр, поиск по q и действия grant_admin, link, unlink | `GET, POST` |

**`backend/src/api/admin/homepage-banners/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/homepage-banners/route.ts) | Чтение и управление каруселью | `GET, POST` |

**`backend/src/api/admin/homepage-banners/media/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/homepage-banners/media/route.ts) | Загрузка медиа баннера | `POST` |

**`backend/src/api/admin/orders/[id]/telegram-delivery/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/orders/%5Bid%5D/telegram-delivery/route.ts) | Доставка уведомления о заказе и код ошибки | `GET` |

**`backend/src/api/admin/product-feeds/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/product-feeds/route.ts) | Отчёт, состояние публикации и операции с фидом | `GET, POST` |

**`backend/src/api/admin/products/[id]/localized-url/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/products/%5Bid%5D/localized-url/route.ts) | Чтение и изменение локализованного адреса товара | `GET, POST` |

**`backend/src/api/admin/products/[id]/option-translations/translate/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/products/%5Bid%5D/option-translations/translate/route.ts) | Перевод опций товара | `POST` |

**`backend/src/api/admin/reviews/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/reviews/route.ts) | Список для модерации | `GET` |

**`backend/src/api/admin/reviews/[id]/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/reviews/%5Bid%5D/route.ts) | Модерация конкретного отзыва | `POST` |

**`backend/src/api/admin/rozetka/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/rozetka/route.ts) | Предпросмотр XML | `GET, POST` |

**`backend/src/api/admin/rozetka/import/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/rozetka/import/route.ts) | Импорт подготовленного товара и вариантов | `POST` |

**`backend/src/api/admin/rozetka/settings/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/rozetka/settings/route.ts) | Чтение и сохранение настроек источника | `GET, POST` |

**`backend/src/api/admin/rozetka/translate/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/rozetka/translate/route.ts) | Перевод данных импорта | `POST` |

**`backend/src/api/admin/staff-activity/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/staff-activity/route.ts) | Просмотр активности сотрудников | `GET` |

**`backend/src/api/admin/staff-activity/visits/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/staff-activity/visits/route.ts) | Регистрация посещения | `POST` |

**`backend/src/api/admin/tamir-chat/[action]/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/admin/tamir-chat/%5Baction%5D/route.ts) | Настройки, операторы, история и ответы. Действия приведены ниже | `GET, POST` |

**`backend/src/api/feeds/products-rs/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/feeds/products-rs/route.ts) | Последний опубликованный XML для витрины | `GET` |

**`backend/src/api/hooks/tamir-chat/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/hooks/tamir-chat/route.ts) | Входящий webhook Telegram | `POST` |

**`backend/src/api/store/catalog/products/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/catalog/products/route.ts) | Каталог с фильтрами и сортировкой | `GET` |

**`backend/src/api/store/chat/[action]/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/chat/%5Baction%5D/route.ts) | Диалоги посетителя. Действия приведены ниже | `GET, POST` |

**`backend/src/api/store/chat/stream/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/chat/stream/route.ts) | Поток событий чата | `GET` |

**`backend/src/api/store/custom/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/custom/route.ts) | Технический ответ | `GET` |

**`backend/src/api/store/customer-admin-link/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/customer-admin-link/route.ts) | Видимость ссылки и начало входа сотрудника | `GET, POST` |

**`backend/src/api/store/customer-admin-session/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/customer-admin-session/route.ts) | Обмен одноразового кода на сессию сотрудника | `POST` |

**`backend/src/api/store/customer-cart/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/customer-cart/route.ts) | Восстановление корзины покупателя | `POST` |

**`backend/src/api/store/homepage-banners/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/homepage-banners/route.ts) | Публичная карусель | `GET` |

**`backend/src/api/store/password-reset/start/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/password-reset/start/route.ts) | Начало восстановления пароля | `POST` |

**`backend/src/api/store/password-reset/verify/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/password-reset/verify/route.ts) | Проверка кода и смена пароля | `POST` |

**`backend/src/api/store/product-delivery/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/product-delivery/route.ts) | Расчёт доступной доставки для product_id | `GET` |

**`backend/src/api/store/product-redirects/[handle]/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/product-redirects/%5Bhandle%5D/route.ts) | Разрешение адреса товара | `GET` |

**`backend/src/api/store/products/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/products/route.ts) | Стандартная выдача Medusa с проверкой параметров и экранированием поиска | `GET` |

**`backend/src/api/store/registration/start/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/registration/start/route.ts) | Начало регистрации и отправка кода | `POST` |

**`backend/src/api/store/registration/verify/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/registration/verify/route.ts) | Проверка кода и активация | `POST` |

**`backend/src/api/store/reviews/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/reviews/route.ts) | Опубликованные отзывы и создание отзыва | `GET, POST` |

**`backend/src/api/store/reviews/[id]/vote/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/reviews/%5Bid%5D/vote/route.ts) | Реакция покупателя на отзыв | `POST` |

**`backend/src/api/store/reviews/summary/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/reviews/summary/route.ts) | Сводка рейтингов нескольких товаров | `GET` |

**`backend/src/api/store/wishlist/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/wishlist/route.ts) | Список и добавление в избранное | `GET, POST` |

**`backend/src/api/store/wishlist/[productId]/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`route.ts`](../backend/src/api/store/wishlist/%5BproductId%5D/route.ts) | Удаление товара из избранного | `DELETE` |

## Medusa services

**`backend/src/utils/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`activate-registration.ts`](../backend/src/utils/activate-registration.ts) | Активация покупателя | `registrationProfile, activateRegistration` · Использует этот файл → [`verify/route.ts`](../backend/src/api/store/registration/verify/route.ts) |
| [`admin-decimal-vite.ts`](../backend/src/utils/admin-decimal-vite.ts) | Замена числовых полей при сборке панели | `decimalRules, transformDecimalDashboard, decimalAdminConfig` · Использует этот файл → [`admin-decimals.test.cjs`](../backend/tests/admin-decimals.test.cjs) |
| [`banner-http.ts`](../backend/src/utils/banner-http.ts) | HTTP-ответы баннеров | `bannerAdmin, bannerFailure` · Использует этот файл → [`homepage-banners.test.cjs`](../backend/tests/homepage-banners.test.cjs) |
| [`banner-media.ts`](../backend/src/utils/banner-media.ts) | Загрузка медиа баннеров | `bannerUploadLimit, mediaRoot, decodeBannerImage` · Использует этот файл → [`homepage-banners.test.cjs`](../backend/tests/homepage-banners.test.cjs) |
| [`captcha.ts`](../backend/src/utils/captcha.ts) | Проверка токена формы | `QA_CAPTCHA_BYPASS_FIELD, requestHost, captchaBypassAccepted` · Использует этот файл → [`start/route.ts`](../backend/src/api/store/password-reset/start/route.ts) |
| [`catalog-http.ts`](../backend/src/utils/catalog-http.ts) | Контракт запроса каталога | `CatalogRequest, catalogMiddlewares` · Использует этот файл → [`catalog-http.test.cjs`](../backend/tests/catalog-http.test.cjs) |
| [`catalog-popularity.ts`](../backend/src/utils/catalog-popularity.ts) | Популярность товаров | `popularityQuery, catalogPopularity` · Использует этот файл → [`catalog-popularity.integration.cjs`](../backend/tests/catalog-popularity.integration.cjs) |
| [`catalog-search.ts`](../backend/src/utils/catalog-search.ts) | Поиск по каталогу | `catalogSearchFields, normalizeCatalogSearch, searchCatalogProducts` · Использует этот файл → [`catalog.test.cjs`](../backend/tests/catalog.test.cjs) |
| [`catalog-translations.ts`](../backend/src/utils/catalog-translations.ts) | Перевод выдачи | `localizeCatalogFacets` · Использует этот файл → [`products/route.ts`](../backend/src/api/store/catalog/products/route.ts) |
| [`catalog.ts`](../backend/src/utils/catalog.ts) | Сборка каталога | `catalogSorts, CatalogInput, CatalogInputError` · Использует этот файл → [`catalog.test.cjs`](../backend/tests/catalog.test.cjs) |
| [`category-localization.ts`](../backend/src/utils/category-localization.ts) | Локальные пути категорий | `syncCategoryLocalization, prepareCategoryLocalizations` · Использует этот файл → [`category-localization.integration.cjs`](../backend/tests/category-localization.integration.cjs) |
| [`category-names.ts`](../backend/src/utils/category-names.ts) | Названия категорий | `categoryNames` · Использует этот файл → [`category-localization.ts`](../backend/src/utils/category-localization.ts) |
| [`customer-cart.ts`](../backend/src/utils/customer-cart.ts) | Привязка корзины к покупателю | `customerCartSchema, CustomerCartError, cartAccount` · Использует этот файл → [`customer-cart.spec.ts`](../backend/integration-tests/http/customer-cart.spec.ts) |
| [`decimal-attributes-schema.ts`](../backend/src/utils/decimal-attributes-schema.ts) | Точность веса и размеров | `decimalAttributesSchema` · Использует этот файл → [`decimal-attributes.integration.cjs`](../backend/tests/decimal-attributes.integration.cjs) |
| [`deleted-customer-registration.ts`](../backend/src/utils/deleted-customer-registration.ts) | Регистрация после удаления покупателя | `releaseDeletedCustomerIdentity` · Использует этот файл → [`deleted-customer-registration.integration.cjs`](../backend/tests/deleted-customer-registration.integration.cjs) |
| [`email-layout.ts`](../backend/src/utils/email-layout.ts) | Общий шаблон писем | `escapeHtml, emailLayout` · Использует этот файл → [`order-email.ts`](../backend/src/utils/order-email.ts) |
| [`google-translate.ts`](../backend/src/utils/google-translate.ts) | Клиент сервиса переводов | `translationConfigured, serbianLatin, googleTranslate` · Использует этот файл → [`option-autotranslate.test.cjs`](../backend/tests/option-autotranslate.test.cjs) |
| [`guest-cart-email.ts`](../backend/src/utils/guest-cart-email.ts) | Обработка пустой почты гостя | `clearGuestCartEmail, restoreGuestCartEmail` · Использует этот файл → [`guest-cart-email.test.cjs`](../backend/tests/guest-cart-email.test.cjs) |
| [`homepage-banners.ts`](../backend/src/utils/homepage-banners.ts) | Хранение и публикация баннеров | `BannerError, bannerSchema, setupBanners` · Использует этот файл → [`homepage-banners.spec.ts`](../backend/integration-tests/http/homepage-banners.spec.ts) |
| [`import-scope.ts`](../backend/src/utils/import-scope.ts) | Границы импорта | `missingSourceInventory` · Использует этот файл → [`reorder-import.test.mjs`](../frontend/tests/reorder-import.test.mjs) |
| [`login-rate-limit.ts`](../backend/src/utils/login-rate-limit.ts) | Ограничение частоты входа | `LOGIN_EMAIL_FAIL_LIMIT, LOGIN_IP_FAIL_LIMIT, loginRateSchema` · Использует этот файл → [`login-rate-limit.integration.cjs`](../backend/tests/login-rate-limit.integration.cjs) |
| [`option-auto-translate.ts`](../backend/src/utils/option-auto-translate.ts) | Перевод опций | `translateOptionTexts, fillProductOptionTranslations` · Использует этот файл → [`translate/route.ts`](../backend/src/api/admin/products/%5Bid%5D/option-translations/translate/route.ts) |
| [`order-email.ts`](../backend/src/utils/order-email.ts) | Письмо о покупке | `ReceiptOrder, orderMessage, sendOrderEmail` · Использует этот файл → [`order-email.test.cjs`](../backend/tests/order-email.test.cjs) |
| [`password-reset.ts`](../backend/src/utils/password-reset.ts) | Восстановление доступа | `passwordResetSchema, validateNewPassword, resetTarget` · Использует этот файл → [`password-reset.integration.cjs`](../backend/tests/password-reset.integration.cjs) |
| [`product-urls.ts`](../backend/src/utils/product-urls.ts) | Адреса и готовность переводов товаров | `productUrlSchema, ProductUrlError, englishProductText` · Использует этот файл → [`catalog.spec.ts`](../backend/integration-tests/http/catalog.spec.ts) |
| [`registration-code.ts`](../backend/src/utils/registration-code.ts) | Выдача и проверка кода регистрации | `registrationSchema, registrationEmail, codeHash` · Использует этот файл → [`registration-code.integration.cjs`](../backend/tests/registration-code.integration.cjs) |
| [`registration-email.ts`](../backend/src/utils/registration-email.ts) | Письмо с кодом | `mailConfig, welcomeMessage, sendRegistrationEmail` · Использует этот файл → [`registration-email.test.cjs`](../backend/tests/registration-email.test.cjs) |
| [`review-http.ts`](../backend/src/utils/review-http.ts) | Ошибки API и лимиты запросов | `reviewDb, hashIdentity, customerId` · Использует этот файл → [`login-rate-limit.integration.cjs`](../backend/tests/login-rate-limit.integration.cjs) |
| [`review-schema.ts`](../backend/src/utils/review-schema.ts) | Таблицы отзывов | `reviewSchema` · Использует этот файл → [`login-rate-limit.integration.cjs`](../backend/tests/login-rate-limit.integration.cjs) |
| [`review-validation.ts`](../backend/src/utils/review-validation.ts) | Поля и оценка отзыва | `ReviewError, reviewText, reviewInput` · Использует этот файл → [`[id]/route.ts`](../backend/src/api/admin/reviews/%5Bid%5D/route.ts) |
| [`rozetka-admin.ts`](../backend/src/utils/rozetka-admin.ts) | Управление импортом | `importRequestSchema, validateImport, importedProducts` · Использует этот файл → [`rozetka-admin.test.cjs`](../backend/tests/rozetka-admin.test.cjs) |
| [`rozetka-preview.ts`](../backend/src/utils/rozetka-preview.ts) | Предпросмотр XML | `ROZETKA_SOURCE, sourceSchema, sourceLabel` · Использует этот файл → [`rozetka-admin.test.cjs`](../backend/tests/rozetka-admin.test.cjs) |
| [`rozetka-product-text.ts`](../backend/src/utils/rozetka-product-text.ts) | Подготовка текста импортируемых товаров | `legacyRozetkaHandle, productSlug, rozetkaProductText` · Использует этот файл → [`rozetka-admin.test.cjs`](../backend/tests/rozetka-admin.test.cjs) |
| [`rozetka.ts`](../backend/src/utils/rozetka.ts) | Разбор данных Rozetka | `FeedOffer, numeric, offerSize` · Использует этот файл → [`rozetka-sku.test.cjs`](../backend/tests/rozetka-sku.test.cjs) |
| [`staff-access-policy.ts`](../backend/src/utils/staff-access-policy.ts) | Проверка разрешений роли | `grantUserPrefix, isAppointed, appointedAccess` · Использует этот файл → [`product-feed.test.cjs`](../backend/tests/product-feed.test.cjs) |
| [`staff-activity.ts`](../backend/src/utils/staff-activity.ts) | История действий сотрудников | `recordStaffActivity, recordAdminLogin, recordCredentialAction` · Использует этот файл → [`staff-activity/route.ts`](../backend/src/api/admin/staff-activity/route.ts) |
| [`staff-links.ts`](../backend/src/utils/staff-links.ts) | Назначения и связи с покупателями | `staffLinkSchema, requireActiveAdmin, searchStaff` · Использует этот файл → [`customer-staff-link.spec.ts`](../backend/integration-tests/http/customer-staff-link.spec.ts) |
| [`staff-pages.ts`](../backend/src/utils/staff-pages.ts) | Страницы перехода сотрудника | `sectionName, visitPath, visitedPage` · Использует этот файл → [`staff-activity.tsx`](../backend/src/admin/components/staff-activity.tsx) |
| [`staff-sign-in.ts`](../backend/src/utils/staff-sign-in.ts) | Переход в сессию панели | `staffSignInPath, beginStaffSignIn, consumeStaffSignIn` · Использует этот файл → [`customer-admin-link/route.ts`](../backend/src/api/store/customer-admin-link/route.ts) |
| [`wishlist-http.ts`](../backend/src/utils/wishlist-http.ts) | Ответы API избранного | `WishlistError, wishlistOwner, favoriteProductId` · Использует этот файл → [`[productId]/route.ts`](../backend/src/api/store/wishlist/%5BproductId%5D/route.ts) |
| [`wishlist.ts`](../backend/src/utils/wishlist.ts) | Хранение избранного | `wishlistSchema, validFavoriteProduct, favoriteIds` · Использует этот файл → [`wishlist.spec.ts`](../backend/integration-tests/http/wishlist.spec.ts) |

**`backend/src/utils/chat/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`conversations.ts`](../backend/src/utils/chat/conversations.ts) | Диалоги и сообщения | `ChatIdentity, guest, owned` · Использует этот файл → [`tamir-chat.integration.cjs`](../backend/tests/tamir-chat.integration.cjs) |
| [`delivery.ts`](../backend/src/utils/chat/delivery.ts) | Доставка сообщений и повторы | `deliverOne, drainChat, kickChat` · Использует этот файл → [`tamir-chat.integration.cjs`](../backend/tests/tamir-chat.integration.cjs) |
| [`http-errors.ts`](../backend/src/utils/chat/http-errors.ts) | Коды ошибок чата | `chatBodyErrorHandler` · Использует этот файл → [`tamir-chat-http-errors.test.cjs`](../backend/tests/tamir-chat-http-errors.test.cjs) |
| [`http.ts`](../backend/src/utils/chat/http.ts) | Обработка запросов чата | `chatDb, identity, admin` · Использует этот файл → [`tamir-chat.integration.cjs`](../backend/tests/tamir-chat.integration.cjs) |
| [`images.ts`](../backend/src/utils/chat/images.ts) | Хранение вложений | `IMAGE_MAX_BYTES, ChatImage, prepareImage` · Использует этот файл → [`tamir-chat-images.test.cjs`](../backend/tests/tamir-chat-images.test.cjs) |
| [`providers.ts`](../backend/src/utils/chat/providers.ts) | Внешние сервисы чата | `Transport, telegram, translate` · Использует этот файл → [`tamir-chat.integration.cjs`](../backend/tests/tamir-chat.integration.cjs) |
| [`public-backend-origin.ts`](../backend/src/utils/chat/public-backend-origin.ts) | Проверка публичного адреса API | `publicBackendOrigin` · Использует этот файл → [`public-backend-origin.unit.spec.ts`](../backend/src/utils/chat/__tests__/public-backend-origin.unit.spec.ts) |
| [`schema.ts`](../backend/src/utils/chat/schema.ts) | Таблицы чата | `chatSchema, setupChat` · Использует этот файл → [`order-telegram.spec.ts`](../backend/integration-tests/http/order-telegram.spec.ts) |
| [`security.ts`](../backend/src/utils/chat/security.ts) | Права и защита диалогов | `ChatError, hashGuest, newGuestToken` · Использует этот файл → [`tamir-chat.test.cjs`](../backend/tests/tamir-chat.test.cjs) |
| [`settings.ts`](../backend/src/utils/chat/settings.ts) | Настройки каналов и операторов | `settings, audit, secret` · Использует этот файл → [`order-telegram.spec.ts`](../backend/integration-tests/http/order-telegram.spec.ts) |

**`backend/src/utils/chat/__tests__/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`public-backend-origin.unit.spec.ts`](../backend/src/utils/chat/__tests__/public-backend-origin.unit.spec.ts) | Допустимые адреса API для чата и уведомлений | Зависит от → [`public-backend-origin.ts`](../backend/src/utils/chat/public-backend-origin.ts) |

**`backend/src/utils/order-telegram/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`card.ts`](../backend/src/utils/order-telegram/card.ts) | Текст уведомления о заказе | `loadCard` · Использует этот файл → [`order-telegram.spec.ts`](../backend/integration-tests/http/order-telegram.spec.ts) |
| [`config.ts`](../backend/src/utils/order-telegram/config.ts) | Параметры отправки и очередь | `settingsTable, queueTable, orderTelegramSchema` · Использует этот файл → [`order-telegram.spec.ts`](../backend/integration-tests/http/order-telegram.spec.ts) |
| [`delivery.ts`](../backend/src/utils/order-telegram/delivery.ts) | Доставка и неоднозначные ответы | `deliverOrder` · Использует этот файл → [`order-telegram.spec.ts`](../backend/integration-tests/http/order-telegram.spec.ts) |

**`backend/src/utils/product-feed/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`catalog.ts`](../backend/src/utils/product-feed/catalog.ts) | Выбор товаров для фида | `FeedError, Meta, Variant` · Использует этот файл → [`product-feed.spec.ts`](../backend/integration-tests/http/product-feed.spec.ts) |
| [`probes.ts`](../backend/src/utils/product-feed/probes.ts) | Проверка ссылок и фото | `Probe, Evidence, photoUrl` · Использует этот файл → [`product-feed.test.cjs`](../backend/tests/product-feed.test.cjs) |
| [`schema.ts`](../backend/src/utils/product-feed/schema.ts) | Таблицы фида | `feedSchema` · Использует этот файл → [`product-feed.spec.ts`](../backend/integration-tests/http/product-feed.spec.ts) |
| [`service.ts`](../backend/src/utils/product-feed/service.ts) | Управление версиями и публикацией | `command, Command, invalidate` · Использует этот файл → [`product-feed.spec.ts`](../backend/integration-tests/http/product-feed.spec.ts) |
| [`xml.ts`](../backend/src/utils/product-feed/xml.ts) | Сериализация RSS | `cents, generate` · Использует этот файл → [`product-feed.test.cjs`](../backend/tests/product-feed.test.cjs) |

## Maintenance scripts

**`backend/src/scripts/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`README.md`](../backend/src/scripts/README.md) | TAMIR Maintenance Scripts | — |
| [`add-balkan-regions.ts`](../backend/src/scripts/add-balkan-regions.ts) | Создание предопределённых регионов; сначала изучите валюты и существующие настройки, не добавляйте новые рынки для EN-версии Сербии | `addBalkanRegions` |
| [`add-rsd-prices-to-variants.ts`](../backend/src/scripts/add-rsd-prices-to-variants.ts) | Демо-массовая установка RSD-цены **1200** вариантам первых 500 товаров; не применять как конвертацию рабочих цен | `addRsdPricesToVariants` |
| [`add-store-locales.ts`](../backend/src/scripts/add-store-locales.ts) | Создаёт отсутствующие Translation locales и объединяет локали магазина; по умолчанию `en,sr,sr-RS`, переопределение `STORE_LOCALE_CODES`; npm script `store-locales` | `addStoreLocales` |
| [`check-email.ts`](../backend/src/scripts/check-email.ts) | Проверка SMTP-соединения/авторизации, без отправки письма | `checkEmail` · Зависит от → [`registration-email.ts`](../backend/src/utils/registration-email.ts) |
| [`fix-rozetka-sku.ts`](../backend/src/scripts/fix-rozetka-sku.ts) | Пересчёт SKU импортированных вариантов | `fixRozetkaSku` · Зависит от → [`rozetka-import.ts`](../backend/src/shared/rozetka-import.ts) |
| [`import-rozetka-xml.ts`](../backend/src/scripts/import-rozetka-xml.ts) | Пакетный XML-импорт; цены, остатки и товары изменяются | `importRozetkaXml` · Зависит от → [`rozetka-import.ts`](../backend/src/shared/rozetka-import.ts) |
| [`normalize-rozetka-products.ts`](../backend/src/scripts/normalize-rozetka-products.ts) | Нормализация завершённых старых admin-импортов: базовый SR-текст и читаемый URL, сохранение исходного текста/старого alias | `normalizeRozetkaProducts` · Использует этот файл → [`rozetka-admin.test.cjs`](../backend/tests/rozetka-admin.test.cjs) |
| [`normalize-shipping-names.ts`](../backend/src/scripts/normalize-shipping-names.ts) | Сразу обрезает крайние пробелы у непустых названий неудалённых способов доставки | `normalizeShippingNames` |
| [`prepare-english-store.ts`](../backend/src/scripts/prepare-english-store.ts) | Запись недостающих переводов категорий/EN-товаров/опций и синхронизация URL; может вызвать Google и исправить EN-текст с кириллицей; dry run нет | `prepareEnglishStore` · Зависит от → [`category-localization.ts`](../backend/src/utils/category-localization.ts) |
| [`seed-qa-reviews.ts`](../backend/src/scripts/seed-qa-reviews.ts) | Подготовка опубликованных QA-отзывов для тестов стенда | `seedQaReviews` |
| [`seed.ts`](../backend/src/scripts/seed.ts) | Демо-магазин/товары/настройки; `npm run seed:dev` | `seedDemoData` |
| [`set-category-seo.ts`](../backend/src/scripts/set-category-seo.ts) | Тексты Medusa из SEO_DATA_FILE | `setCategorySeo` · Зависит от → [`category-localization.ts`](../backend/src/utils/category-localization.ts) |
| [`set-product-seo.ts`](../backend/src/scripts/set-product-seo.ts) | Тексты Medusa из SEO_DATA_FILE | `setProductSeo` · Зависит от → [`product-urls.ts`](../backend/src/utils/product-urls.ts) |
| [`setup-decimal-attributes.ts`](../backend/src/scripts/setup-decimal-attributes.ts) | Расширение размеров/веса variant/inventory до double precision; сохраняет данные, не откатывает тип к integer | `setupDecimalAttributes` · Зависит от → [`decimal-attributes-schema.ts`](../backend/src/utils/decimal-attributes-schema.ts) |
| [`setup-reviews.ts`](../backend/src/scripts/setup-reviews.ts) | Повторяемое создание TAMIR Chat/settings/secrets/outbox, review/vote/audit/rate, registration-code, password-reset и product-URL таблиц/indexes в транзакции | `setupReviews` · Зависит от → [`schema.ts`](../backend/src/utils/chat/schema.ts) |
| [`staging-mail-check.ts`](../backend/src/scripts/staging-mail-check.ts) | Контрольное письмо через тестовый SMTP и проверка поступления в Mailpit | `stagingMailCheck` · Зависит от → [`registration-email.ts`](../backend/src/utils/registration-email.ts) |

**`backend/src/scripts/data/`**

| Файл | Назначение |
| --- | --- |
| [`seo-categories-2026-11.json`](../backend/src/scripts/data/seo-categories-2026-11.json) | Исходные данные редактора SEO |
| [`seo-twins-2026-11.json`](../backend/src/scripts/data/seo-twins-2026-11.json) | Исходные данные редактора SEO |

## Backend extensions

**`backend/src/jobs/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`README.md`](../backend/src/jobs/README.md) | Scheduled Jobs | — |
| [`order-telegram.ts`](../backend/src/jobs/order-telegram.ts) | Доставка заказов каждые 10 с | `sendOrderNotifications, config` · Зависит от → [`delivery.ts`](../backend/src/utils/order-telegram/delivery.ts) |
| [`product-feed.ts`](../backend/src/jobs/product-feed.ts) | Проверка фида каждые 30 с | `refreshFeed, config` · Зависит от → [`service.ts`](../backend/src/utils/product-feed/service.ts) |
| [`tamir-chat.ts`](../backend/src/jobs/tamir-chat.ts) | Доставка и очистка чата каждые 10 с | `chatWorker, config` · Зависит от → [`conversations.ts`](../backend/src/utils/chat/conversations.ts) |

**`backend/src/links/`**

| Файл | Назначение |
| --- | --- |
| [`README.md`](../backend/src/links/README.md) | Custom Module Links |

**`backend/src/modules/`**

| Файл | Назначение |
| --- | --- |
| [`README.md`](../backend/src/modules/README.md) | Custom Modules |

**`backend/src/shared/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`banner-carousel.css`](../backend/src/shared/banner-carousel.css) | Стили · shared | — |
| [`banner-carousel.tsx`](../backend/src/shared/banner-carousel.tsx) | Общая карусель баннеров | `swipeDirection, BannerCarousel` · Использует этот файл → [`homepage-banners/page.tsx`](../backend/src/admin/routes/homepage-banners/page.tsx) |
| [`banner-model.ts`](../backend/src/shared/banner-model.ts) | Контракт баннеров | `BannerLocale, BannerText, Banner` · Использует этот файл → [`homepage-banners.integration.cjs`](../backend/tests/homepage-banners.integration.cjs) |
| [`chat-config.ts`](../backend/src/shared/chat-config.ts) | Общие настройки чата | `localized, templateNames, chatConfigSchema` · Использует этот файл → [`tamir-chat.spec.ts`](../backend/integration-tests/http/tamir-chat.spec.ts) |
| [`option-translations.ts`](../backend/src/shared/option-translations.ts) | Модель перевода опций | `optionLocales, Translation, Option` · Использует этот файл → [`option-translations.ts`](../backend/src/admin/lib/option-translations.ts) |
| [`product-feed.ts`](../backend/src/shared/product-feed.ts) | Контракт товарного фида | `Settings, Entry, Report` · Использует этот файл → [`product-feeds/page.tsx`](../backend/src/admin/routes/product-feeds/page.tsx) |
| [`rozetka-import.ts`](../backend/src/shared/rozetka-import.ts) | Контракт импорта Rozetka | `DEFAULT_XML_URL, MAX_XML_BYTES, ImportSource` · Использует этот файл → [`rozetka-admin.test.cjs`](../backend/tests/rozetka-admin.test.cjs) |

**`backend/src/subscribers/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`README.md`](../backend/src/subscribers/README.md) | TAMIR Events | — |
| [`category-localized-url.ts`](../backend/src/subscribers/category-localized-url.ts) | Синхронизация пути категории | `categoryLocalizedUrl, config` · Зависит от → [`category-localization.ts`](../backend/src/utils/category-localization.ts) |
| [`customer-welcome.ts`](../backend/src/subscribers/customer-welcome.ts) | Приветственное письмо | `customerWelcome, config` · Использует этот файл → [`registration-email.test.cjs`](../backend/tests/registration-email.test.cjs) |
| [`order-confirmation.ts`](../backend/src/subscribers/order-confirmation.ts) | Подтверждение заказа по почте | `orderConfirmation, config` · Использует этот файл → [`order-email.spec.ts`](../backend/integration-tests/http/order-email.spec.ts) |
| [`order-telegram.ts`](../backend/src/subscribers/order-telegram.ts) | Постановка заказа в очередь | `orderTelegram, config` · Использует этот файл → [`order-telegram.spec.ts`](../backend/integration-tests/http/order-telegram.spec.ts) |
| [`product-feed.ts`](../backend/src/subscribers/product-feed.ts) | Отметка изменений для пересчёта | `markDirty, config` · Зависит от → [`service.ts`](../backend/src/utils/product-feed/service.ts) |
| [`product-localized-url.ts`](../backend/src/subscribers/product-localized-url.ts) | Синхронизация пути товара | `productLocalizedUrl, config` · Зависит от → [`product-urls.ts`](../backend/src/utils/product-urls.ts) |

**`backend/src/workflows/`**

| Файл | Назначение |
| --- | --- |
| [`README.md`](../backend/src/workflows/README.md) | Custom Workflows |

**`backend/src/workflows/hooks/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`guest-cart-email.ts`](../backend/src/workflows/hooks/guest-cart-email.ts) | Очистка адреса гостя при оформлении | Зависит от → [`guest-cart-email.ts`](../backend/src/utils/guest-cart-email.ts) |

## Backend tests

**`backend/tests/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`admin-decimals.test.cjs`](../backend/tests/admin-decimals.test.cjs) | Десятичные в админке: валидация, pinned-патчи дашборда | Зависит от → [`number.ts`](../backend/src/admin/decimal/number.ts) |
| [`auth-secrets.test.cjs`](../backend/tests/auth-secrets.test.cjs) | Отказ weak/template-секретов | — |
| [`captcha-qa-bypass.test.cjs`](../backend/tests/captcha-qa-bypass.test.cjs) | Для тестового режима нужны разрешённый хост и корректная метка. На проде режим запрещён | — |
| [`catalog-http.test.cjs`](../backend/tests/catalog-http.test.cjs) | real Medusa middleware and route: channel scoping, full scan, global price sort, exact count and private response | Зависит от → [`products/route.ts`](../backend/src/api/store/catalog/products/route.ts) |
| [`catalog-popularity.integration.cjs`](../backend/tests/catalog-popularity.integration.cjs) | PostgreSQL popularity counts net completed sales once, ignoring old versions, deleted/draft/canceled/foreign orders | Зависит от → [`catalog-popularity.ts`](../backend/src/utils/catalog-popularity.ts) |
| [`catalog.test.cjs`](../backend/tests/catalog.test.cjs) | Утилиты каталога: фасеты, связи «размер+цвет+цена», поиск с диакритикой | Зависит от → [`catalog-search.ts`](../backend/src/utils/catalog-search.ts) |
| [`category-localization.integration.cjs`](../backend/tests/category-localization.integration.cjs) | Бэкфилл нативных переводов, уникальность адресов | Зависит от → [`category-localization.ts`](../backend/src/utils/category-localization.ts) |
| [`customer-cart.test.cjs`](../backend/tests/customer-cart.test.cjs) | Возврат последней незавершённой аккаунтной корзины без правки количеств | Зависит от → [`customer-cart/route.ts`](../backend/src/api/store/customer-cart/route.ts) |
| [`decimal-attributes.integration.cjs`](../backend/tests/decimal-attributes.integration.cjs) | Идемпотентность миграции decimal-атрибутов | Зависит от → [`decimal-attributes-schema.ts`](../backend/src/utils/decimal-attributes-schema.ts) |
| [`deleted-customer-registration.integration.cjs`](../backend/tests/deleted-customer-registration.integration.cjs) | Повторная регистрация удалённого клиента, конкурентный cleanup | Зависит от → [`deleted-customer-registration.ts`](../backend/src/utils/deleted-customer-registration.ts) |
| [`guard-env.test.cjs`](../backend/tests/guard-env.test.cjs) | Гард изоляции: боевые строки подключения отвергаются, пропускаются только базы `_test` | Зависит от → [`guard-env.cjs`](../backend/test-support/guard-env.cjs) |
| [`guest-cart-email.test.cjs`](../backend/tests/guest-cart-email.test.cjs) | Очистка email гостевой корзины: отвязка клиента без изменения клиента, compensation (`restore`), повторный вызов без email | Зависит от → [`guest-cart-email.ts`](../backend/src/utils/guest-cart-email.ts) |
| [`homepage-banners.integration.cjs`](../backend/tests/homepage-banners.integration.cjs) | SQL-черновики баннеров, атомарная публикация (в т.ч. конкурентная), публикация одного баннера и settings/order не публикуют чужие черновики, деактивация,… | Зависит от → [`guard-env.cjs`](../backend/test-support/guard-env.cjs) |
| [`homepage-banners.test.cjs`](../backend/tests/homepage-banners.test.cjs) | Валидация баннеров: обязательные оба языка, картинка и парный CTA, границы настроек | Зависит от → [`homepage-banners/route.ts`](../backend/src/api/store/homepage-banners/route.ts) |
| [`login-rate-limit.integration.cjs`](../backend/tests/login-rate-limit.integration.cjs) | five failed attempts block the email+IP pair on the sixth | Зависит от → [`login-rate-limit.ts`](../backend/src/utils/login-rate-limit.ts) |
| [`option-autotranslate.test.cjs`](../backend/tests/option-autotranslate.test.cjs) | Preview до оплаты, отказ чужим option ID, пакетный перевод | Зависит от → [`translate/route.ts`](../backend/src/api/admin/products/%5Bid%5D/option-translations/translate/route.ts) |
| [`order-email.test.cjs`](../backend/tests/order-email.test.cjs) | Письмо-квитанция заказа: номер, варианты, количества и итог со скидками в major единицах | Зависит от → [`order-confirmation.ts`](../backend/src/subscribers/order-confirmation.ts) |
| [`password-guard.test.cjs`](../backend/tests/password-guard.test.cjs) | Условия включения защиты стенда и доступ к маршрутам | Зависит от → [`guard.ts`](../backend/src/api/guard.ts) |
| [`password-reset.integration.cjs`](../backend/tests/password-reset.integration.cjs) | Коды сброса: срок, lockout, повторный запрос, конкурентные подтверждения | Зависит от → [`password-reset.ts`](../backend/src/utils/password-reset.ts) |
| [`product-delivery.test.cjs`](../backend/tests/product-delivery.test.cjs) | Доставка на карточке: неизвестная/несовпадающая опция ≠ «бесплатно», pickup и отключённые провайдеры, невалидные/неопубликованные/вне канала товары, отсутствие… | Зависит от → [`product-delivery/route.ts`](../backend/src/api/store/product-delivery/route.ts) |
| [`product-feed.integration.cjs`](../backend/tests/product-feed.integration.cjs) | Создание и восстановление версий, очередь, пауза, конкурентная запись, журнал и выдача последнего успешного XML | Зависит от → [`guard-env.cjs`](../backend/test-support/guard-env.cjs) |
| [`product-feed.test.cjs`](../backend/tests/product-feed.test.cjs) | Идентификаторы вариантов, экранирование, акции, цены и наличие в RSS | Зависит от → [`product-feed.cjs`](../backend/test-support/product-feed.cjs) |
| [`product-urls.integration.cjs`](../backend/tests/product-urls.integration.cjs) | Уникальные EN-URL при импорте, алиасы, redirect-маршрут | Зависит от → [`[handle]/route.ts`](../backend/src/api/store/product-redirects/%5Bhandle%5D/route.ts) |
| [`registration-code.integration.cjs`](../backend/tests/registration-code.integration.cjs) | code has six digits, is hashed at rest, and expires after ten minutes | Зависит от → [`registration-code.ts`](../backend/src/utils/registration-code.ts) |
| [`registration-email.test.cjs`](../backend/tests/registration-email.test.cjs) | SMTP requires credentials and encryption | Зависит от → [`customer-welcome.ts`](../backend/src/subscribers/customer-welcome.ts) |
| [`reviews.integration.cjs`](../backend/tests/reviews.integration.cjs) | Полный отзывный lifecycle на реальной схеме | Зависит от → [`[id]/route.ts`](../backend/src/api/admin/reviews/%5Bid%5D/route.ts) |
| [`rozetka-admin.test.cjs`](../backend/tests/rozetka-admin.test.cjs) | real XML parser groups size offers, builds SKUs as article-size from url, keeps legacy sku and photos, reports placeholder colors | Зависит от → [`settings/route.ts`](../backend/src/api/admin/rozetka/settings/route.ts) |
| [`rozetka-native.ts`](../backend/tests/rozetka-native.ts) | Реальные import-workflow создают товары/варианты/переводы | `testNativeImport` · Зависит от → [`rozetka-import.ts`](../backend/src/shared/rozetka-import.ts) |
| [`rozetka-sku.test.cjs`](../backend/tests/rozetka-sku.test.cjs) | Извлечение артикула из адреса предложения | Зависит от → [`rozetka-import.ts`](../backend/src/shared/rozetka-import.ts) |
| [`session-redis.test.cjs`](../backend/tests/session-redis.test.cjs) | Однократная запись о сбое и запись о восстановлении соединения | Зависит от → [`configure-session-redis.mjs`](../backend/scripts/configure-session-redis.mjs) |
| [`staging-contract.test.cjs`](../backend/tests/staging-contract.test.cjs) | Staging-контракт не разъезжается с продуктом: staging-файлы не адресуют production-хосты | — |
| [`subscriber-tracker.test.cjs`](../backend/tests/subscriber-tracker.test.cjs) | Observer подписчиков ждёт реальную асинхронную работу перед cleanup | Зависит от → [`subscriber-tracker.js`](../backend/integration-tests/helpers/subscriber-tracker.js) |
| [`tamir-chat-http-errors.test.cjs`](../backend/tests/tamir-chat-http-errors.test.cjs) | Ошибки тела чата: `413` без логирования и отражения приватных payload | Зависит от → [`http-errors.ts`](../backend/src/utils/chat/http-errors.ts) |
| [`tamir-chat-images.test.cjs`](../backend/tests/tamir-chat-images.test.cjs) | Картинки чата: декод JPEG/PNG/WebP, снятие метаданных, приватные JPEG с ограничением размера/пикселей | Зависит от → [`images.ts`](../backend/src/utils/chat/images.ts) |
| [`tamir-chat.integration.cjs`](../backend/tests/tamir-chat.integration.cjs) | 15 SQL-сценариев чата: персист и revision-конфликты, шифрование секретов | Зависит от → [`guard-env.cjs`](../backend/test-support/guard-env.cjs) |
| [`tamir-chat.test.cjs`](../backend/tests/tamir-chat.test.cjs) | Логика чата: гость — имя и независимо валидируемые контакты | Зависит от → [`chat-config.ts`](../backend/src/shared/chat-config.ts) |
| [`wishlist.integration.cjs`](../backend/tests/wishlist.integration.cjs) | SQL: параллельные сохранения идемпотентны (без дублей), аккаунты изолированы, повторные delete корректны | Зависит от → [`guard-env.cjs`](../backend/test-support/guard-env.cjs) |
| [`wishlist.test.cjs`](../backend/tests/wishlist.test.cjs) | Wishlist API: auth-скоуп по `actor_id`, запрет инъекции `customer_id` в теле, private-заголовки кэша, валидация `product_id`, безопасная (без деталей) ошибка… | Зависит от → [`[productId]/route.ts`](../backend/src/api/store/wishlist/%5BproductId%5D/route.ts) |

## Integration tests

**`backend/integration-tests/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`setup.js`](../backend/integration-tests/setup.js) | Проверка изоляции среды перед Jest | Зависит от → [`guard-env.cjs`](../backend/test-support/guard-env.cjs) |

**`backend/integration-tests/helpers/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`subscriber-tracker.js`](../backend/integration-tests/helpers/subscriber-tracker.js) | Наблюдение за событиями в интеграционных тестах | Использует этот файл → [`catalog.spec.ts`](../backend/integration-tests/http/catalog.spec.ts) |

**`backend/integration-tests/http/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`README.md`](../backend/integration-tests/http/README.md) | HTTP Integration Tests | — |
| [`auth-negative.spec.ts`](../backend/integration-tests/http/auth-negative.spec.ts) | Граница аутентификации на реальном HTTP: списки товаров и заказов в admin отклоняются без сессии | — |
| [`catalog.spec.ts`](../backend/integration-tests/http/catalog.spec.ts) | `GET /store/catalog/products` на созданной схеме: опубликованные товары sales channel с ценой/налогом региона (со статусом 200) | Зависит от → [`subscriber-tracker.js`](../backend/integration-tests/helpers/subscriber-tracker.js) |
| [`customer-cart.spec.ts`](../backend/integration-tests/http/customer-cart.spec.ts) | Аккаунтная корзина на реальном HTTP: возврат аккаунтных корзин и сохранение устаревших позиций, изоляция владельцев, guest checkout не ломается | Зависит от → [`customer-cart.ts`](../backend/src/utils/customer-cart.ts) |
| [`customer-staff-link.spec.ts`](../backend/integration-tests/http/customer-staff-link.spec.ts) | Привязка покупателя к сотруднику, назначение прав, отзыв и история | Зависит от → [`staff-links.ts`](../backend/src/utils/staff-links.ts) |
| [`guest-cart-email.spec.ts`](../backend/integration-tests/http/guest-cart-email.spec.ts) | Очистка ранее введённого guest email и связи с клиентом: не восстанавливается при следующем обновлении | Зависит от → [`customer-cart.ts`](../backend/src/utils/customer-cart.ts) |
| [`health.spec.ts`](../backend/integration-tests/http/health.spec.ts) | Medusa-приложение поднимается и отвечает по HTTP | — |
| [`homepage-banners.spec.ts`](../backend/integration-tests/http/homepage-banners.spec.ts) | Баннеры по HTTP: требуется admin-разрешение, черновики изолированы, публикация только явной revision | Зависит от → [`homepage-banners.ts`](../backend/src/utils/homepage-banners.ts) |
| [`order-email.spec.ts`](../backend/integration-tests/http/order-email.spec.ts) | Проекция письма-квитанции совпадает с родными HTTP-данными заказа: количества и итог по нескольким позициям | Зависит от → [`order-confirmation.ts`](../backend/src/subscribers/order-confirmation.ts) |
| [`order-telegram.spec.ts`](../backend/integration-tests/http/order-telegram.spec.ts) | Однократная обработка заказа с витрины, исключение ручного заказа и повтор после отказа | Зависит от → [`order-telegram.ts`](../backend/src/subscribers/order-telegram.ts) |
| [`product-delivery.spec.ts`](../backend/integration-tests/http/product-delivery.spec.ts) | Доставка на карточке по HTTP: отражает изменение настроенной цены, цены региона, правила магазина и видимость товара | — |
| [`product-feed.spec.ts`](../backend/integration-tests/http/product-feed.spec.ts) | Шесть вариантов и цены корзины Сербии, исключение черновика и другого канала | Зависит от → [`catalog.ts`](../backend/src/utils/product-feed/catalog.ts) |
| [`tamir-chat.spec.ts`](../backend/integration-tests/http/tamir-chat.spec.ts) | Чат по HTTP: аккаунты и claimed гости изолированы, admin-секреты не раскрываются | Зависит от → [`chat-config.ts`](../backend/src/shared/chat-config.ts) |
| [`wishlist.spec.ts`](../backend/integration-tests/http/wishlist.spec.ts) | Wishlist по HTTP: auth, идемпотентность, изоляция аккаунтов, удаление устаревших товаров | Зависит от → [`wishlist.ts`](../backend/src/utils/wishlist.ts) |

## Backend configuration

**`backend/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`.env.example`](../backend/.env.example) | Образец переменных окружения | — |
| [`.gitignore`](../backend/.gitignore) | Локальные файлы вне Git | — |
| [`.npmrc`](../backend/.npmrc) | Настройки npm | — |
| [`README.md`](../backend/README.md) | TAMIR backend | — |
| [`instrumentation.ts`](../backend/instrumentation.ts) | Отложенная настройка OpenTelemetry | — |
| [`jest.config.js`](../backend/jest.config.js) | Конфигурация Jest | — |
| [`medusa-config.ts`](../backend/medusa-config.ts) | Провайдеры, БД и настройки Medusa | Зависит от → [`admin-decimal-vite.ts`](../backend/src/utils/admin-decimal-vite.ts) |
| [`package-lock.json`](../backend/package-lock.json) | Закреплённые версии зависимостей | — |
| [`package.json`](../backend/package.json) | Зависимости и команды npm | — |
| [`tsconfig.json`](../backend/tsconfig.json) | Настройки компиляции TypeScript | — |

**`backend/scripts/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`configure-session-redis.mjs`](../backend/scripts/configure-session-redis.mjs) | Подключение сессий к Redis | `observeSessionRedis, configureSessionRedis` · Использует этот файл → [`session-redis.test.cjs`](../backend/tests/session-redis.test.cjs) |
| [`postbuild-server.mjs`](../backend/scripts/postbuild-server.mjs) | Подготовка серверного каталога после сборки | Зависит от → [`configure-session-redis.mjs`](../backend/scripts/configure-session-redis.mjs) |
| [`start-server.mjs`](../backend/scripts/start-server.mjs) | Запуск собранного сервера | — |

**`backend/test-support/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`guard-env.cjs`](../backend/test-support/guard-env.cjs) | Защита тестовой базы | Использует этот файл → [`setup.js`](../backend/integration-tests/setup.js) |
| [`guard-env.mjs`](../backend/test-support/guard-env.mjs) | Проверка переменных тестовой среды | `assertNonProduction, assertEnvironmentSafe, collectDatabaseUrls` · Использует этот файл → [`run-tests.mjs`](../backend/test-support/run-tests.mjs) |
| [`product-feed.cjs`](../backend/test-support/product-feed.cjs) | Подготовка данных фида для тестов | Использует этот файл → [`product-feed.integration.cjs`](../backend/tests/product-feed.integration.cjs) |
| [`run-tests.mjs`](../backend/test-support/run-tests.mjs) | Подбор и запуск тестов backend | Зависит от → [`guard-env.mjs`](../backend/test-support/guard-env.mjs) |

## Deployment scripts

**`scripts/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`activate-release.sh`](../scripts/activate-release.sh) | Переключение версии на VPS | — |
| [`activate-staging-release.sh`](../scripts/activate-staging-release.sh) | Переключение версии стенда | — |
| [`check-chat-origin.mjs`](../scripts/check-chat-origin.mjs) | Проверка адресов чата | `checkChatOrigin` · Использует этот файл → [`production-chat.test.mjs`](../test-support/production-chat.test.mjs) |
| [`check-review-config.cjs`](../scripts/check-review-config.cjs) | Проверка настроек отзывов | — |
| [`deploy-staging.sh`](../scripts/deploy-staging.sh) | Сборка и выпуск на стенд | — |
| [`deploy-vps.sh`](../scripts/deploy-vps.sh) | Резервирование, сборка и выпуск на VPS | — |
| [`seo-headers-check.sh`](../scripts/seo-headers-check.sh) | Проверка HTTP-заголовков для поиска | — |
| [`staging-bootstrap.sh`](../scripts/staging-bootstrap.sh) | Первичная настройка стенда | — |
| [`staging-db-refresh.sh`](../scripts/staging-db-refresh.sh) | Обновление базы стенда | — |
| [`staging-smoke.sh`](../scripts/staging-smoke.sh) | Проверки доступности после выпуска | — |
| [`staging-tunnel.sh`](../scripts/staging-tunnel.sh) | Настройка туннеля стенда | — |
| [`sync-banner-renderer.mjs`](../scripts/sync-banner-renderer.mjs) | Синхронизация отображения баннеров | — |

**`scripts/lib/`**

| Файл | Назначение |
| --- | --- |
| [`staging-release.sh`](../scripts/lib/staging-release.sh) | Общие операции релизов стенда |

**`scripts/sql/`**

| Файл | Назначение |
| --- | --- |
| [`staging-anonymize.sql`](../scripts/sql/staging-anonymize.sql) | Обезличивание данных для стенда |

## Release checks

**`test-support/`**

| Файл | Назначение | Код и связи |
| --- | --- | --- |
| [`production-chat.test.mjs`](../test-support/production-chat.test.mjs) | Проверка конфигурации чата | Зависит от → [`check-chat-origin.mjs`](../scripts/check-chat-origin.mjs) |
| [`verify-deploy-dispatch.mjs`](../test-support/verify-deploy-dispatch.mjs) | Условия ручного выпуска | — |
| [`verify-deploy-pin.mjs`](../test-support/verify-deploy-pin.mjs) | Проверка закрепления SHA релиза | — |
| [`verify-deploy-staging.mjs`](../test-support/verify-deploy-staging.mjs) | Условия развёртывания стенда | — |
| [`verify-perimeter-bind.mjs`](../test-support/verify-perimeter-bind.mjs) | Проверка адресов привязки сервисов | — |

## GitHub Actions

**`.github/workflows/`**

| Файл | Назначение |
| --- | --- |
| [`deploy-staging.yml`](../.github/workflows/deploy-staging.yml) | Проверка SHA и выпуск на стенд |
| [`deploy.yml`](../.github/workflows/deploy.yml) | Ручной выпуск на VPS |
| [`verify.yml`](../.github/workflows/verify.yml) | Проверки веток и PR |

## Documentation

**`docs/`**

| Файл | Назначение |
| --- | --- |
| [`02_EXISTING_TESTS_AUDIT.md`](../docs/02_EXISTING_TESTS_AUDIT.md) | TAMIR.RS — Existing Test Suite Audit and Coverage Improvement Plan |
| [`ACCOUNT-RECOVERY.md`](../docs/ACCOUNT-RECOVERY.md) | Account Recovery and Guest Checkout |
| [`ADMIN-DECIMALS.md`](../docs/ADMIN-DECIMALS.md) | Decimal Values in Admin |
| [`ARCHITECTURE.md`](../docs/ARCHITECTURE.md) | Архитектура и движение данных |
| [`BROWSER-LANGUAGE.md`](../docs/BROWSER-LANGUAGE.md) | Browser Language and Public Addresses |
| [`CART-PREVIEW.md`](../docs/CART-PREVIEW.md) | Cart Preview |
| [`CATALOG-API.md`](../docs/CATALOG-API.md) | Catalog API |
| [`CHECKOUT.md`](../docs/CHECKOUT.md) | Оформление и сверка заказа |
| [`CODE-AUDIT-2026-10-23.md`](../docs/CODE-AUDIT-2026-10-23.md) | Code and CI/CD Audit: October 23, 2026 |
| [`CUSTOMER-ADMIN-ACCESS.md`](../docs/CUSTOMER-ADMIN-ACCESS.md) | Доступ покупателя к Medusa Admin |
| [`CUSTOMER-CART.md`](../docs/CUSTOMER-CART.md) | Account Cart |
| [`DATA-MAP.md`](../docs/DATA-MAP.md) | Состояние и таблицы |
| [`DOCKER-EXIT-PLAN.md`](../docs/DOCKER-EXIT-PLAN.md) | Plan to Drop Docker in TAMIR |
| [`EMAIL.md`](../docs/EMAIL.md) | Emails: Confirmation, Recovery and Welcome |
| [`ENVIRONMENT.md`](../docs/ENVIRONMENT.md) | Environment |
| [`FIGMA-ALIGNMENT.md`](../docs/FIGMA-ALIGNMENT.md) | Storefront and Figma Alignment |
| [`FILE-INDEX.md`](../docs/FILE-INDEX.md) | Указатель всех файлов |
| [`FRONTEND-REDESIGN.md`](../docs/FRONTEND-REDESIGN.md) | TAMIR Storefront Redesign — Historical Release Notes |
| [`GOOGLE-SEARCH-CONSOLE.md`](../docs/GOOGLE-SEARCH-CONSOLE.md) | Sitemap, Robots and Google Search Console |
| [`HOMEPAGE-BANNERS.md`](../docs/HOMEPAGE-BANNERS.md) | Banner Carousel |
| [`HTTP-ROUTES.md`](../docs/HTTP-ROUTES.md) | Контракты маршрутов |
| [`IMPORT-MODES.md`](../docs/IMPORT-MODES.md) | CLI XML Import and Sync Modes |
| [`LEGAL-AND-COOKIES.md`](../docs/LEGAL-AND-COOKIES.md) | TAMIR: Terms, Privacy Policy and Cookies |
| [`LOCALIZATION.md`](../docs/LOCALIZATION.md) | Translations for Products, Categories and Options |
| [`MAINTENANCE.md`](../docs/MAINTENANCE.md) | Обновление документации |
| [`PRODUCT-DELIVERY.md`](../docs/PRODUCT-DELIVERY.md) | Delivery Cost on the Product Page |
| [`PRODUCT-FEEDS.md`](../docs/PRODUCT-FEEDS.md) | Товарный фид TAMIR Serbia |
| [`PRODUCT-SEO.md`](../docs/PRODUCT-SEO.md) | Product Addresses and Structured Data |
| [`QA-PLAYBOOK.md`](../docs/QA-PLAYBOOK.md) | Ручная проверка магазина |
| [`README.md`](../docs/README.md) | TAMIR Documentation |
| [`REGISTRATION.md`](../docs/REGISTRATION.md) | Registration with Email Confirmation |
| [`RELEASE-CHECKLIST.md`](../docs/RELEASE-CHECKLIST.md) | Выбор версии для выпуска |
| [`RESPONSIVE-V2.md`](../docs/RESPONSIVE-V2.md) | Responsive TAMIR Storefront v2 |
| [`REVIEWS.md`](../docs/REVIEWS.md) | Product Reviews and CAPTCHA |
| [`ROZETKA-ADMIN-IMPORT.md`](../docs/ROZETKA-ADMIN-IMPORT.md) | Rozetka Import via the Admin |
| [`SECRETS.md`](../docs/SECRETS.md) | TAMIR Secrets: Stored Outside Git |
| [`SEO-AUDIT-2026-10-12.md`](../docs/SEO-AUDIT-2026-10-12.md) | Search Console Check — October 12, 2026 |
| [`SEO-AUDIT-2026-11-10.md`](../docs/SEO-AUDIT-2026-11-10.md) | Search Console: Audit of November 10, 2026 |
| [`STAGING.md`](../docs/STAGING.md) | Staging: test.tamir.rs / test-api.tamir.rs |
| [`STOCK-FEEDBACK.md`](../docs/STOCK-FEEDBACK.md) | Stock on the Product Page and in the Cart |
| [`SUPPORT-CONTACTS.md`](../docs/SUPPORT-CONTACTS.md) | Контакты в шапке витрины (TB-75) |
| [`TAMIR-CHAT-AUDIT-2026-11.md`](../docs/TAMIR-CHAT-AUDIT-2026-11.md) | TAMIR Chat — Production Audit (November 2026) |
| [`TAMIR-CHAT.md`](../docs/TAMIR-CHAT.md) | TAMIR Chat |
| [`TESTING-RULES.md`](../docs/TESTING-RULES.md) | Testing Rules (for Engineers and AI Agents) |
| [`TESTING.md`](../docs/TESTING.md) | Verifying Changes |
| [`WISHLIST.md`](../docs/WISHLIST.md) | Wishlist |

**`docs/images/`**

| Файл | Назначение |
| --- | --- |
| [`checkout-imports.svg`](../docs/images/checkout-imports.svg) | Схема импортов оформления заказа |
| [`storefront.webp`](../docs/images/storefront.webp) | Обложка документации |

**`docs/seo/`**

| Файл | Назначение |
| --- | --- |
| [`README.md`](../docs/seo/README.md) | SEO TAMIR в Codex |
| [`SEO_AUDIT.md`](../docs/seo/SEO_AUDIT.md) | Аудит tamir.rs • 24 декабря 2026 |
| [`SEO_IMPLEMENTATION_PLAN.md`](../docs/seo/SEO_IMPLEMENTATION_PLAN.md) | План внедрения |
| [`SEO_KEYWORDS.csv`](../docs/seo/SEO_KEYWORDS.csv) | Редакторские данные SEO |
| [`SEO_METADATA.csv`](../docs/seo/SEO_METADATA.csv) | Редакторские данные SEO |
| [`SOURCES.md`](../docs/seo/SOURCES.md) | Источники навыков TAMIR |

**`docs/seo/licenses/`**

| Файл | Назначение |
| --- | --- |
| [`Luzikov.txt`](../docs/seo/licenses/Luzikov.txt) | Материал SEO |
| [`Notysoty.txt`](../docs/seo/licenses/Notysoty.txt) | Материал SEO |
| [`kostja94.txt`](../docs/seo/licenses/kostja94.txt) | Материал SEO |
| [`tamedbeast.txt`](../docs/seo/licenses/tamedbeast.txt) | Материал SEO |

## OpenSpec archive

**`openspec/changes/archive/`**

| Файл | Назначение |
| --- | --- |
| [`.gitkeep`](../openspec/changes/archive/.gitkeep) | Сохранение каталога в Git |

**`openspec/changes/archive/2026-10-27-document-current-behavior/`**

| Файл | Назначение |
| --- | --- |
| [`.openspec.yaml`](../openspec/changes/archive/2026-10-27-document-current-behavior/.openspec.yaml) | Метаданные изменения OpenSpec |
| [`design.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/design.md) | Проектное решение |
| [`proposal.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/proposal.md) | Цель изменения |
| [`tasks.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/tasks.md) | Задачи изменения |

**`openspec/changes/archive/2026-10-27-document-current-behavior/specs/administration/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/administration/spec.md) | Архив требований · administration |

**`openspec/changes/archive/2026-10-27-document-current-behavior/specs/cart-checkout/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/cart-checkout/spec.md) | Архив требований · cart-checkout |

**`openspec/changes/archive/2026-10-27-document-current-behavior/specs/customer-auth/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/customer-auth/spec.md) | Архив требований · customer-auth |

**`openspec/changes/archive/2026-10-27-document-current-behavior/specs/customer-orders/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/customer-orders/spec.md) | Архив требований · customer-orders |

**`openspec/changes/archive/2026-10-27-document-current-behavior/specs/localization/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/localization/spec.md) | Архив требований · localization |

**`openspec/changes/archive/2026-10-27-document-current-behavior/specs/platform-architecture/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/platform-architecture/spec.md) | Архив требований · platform-architecture |

**`openspec/changes/archive/2026-10-27-document-current-behavior/specs/product-catalog/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/product-catalog/spec.md) | Архив требований · product-catalog |

**`openspec/changes/archive/2026-10-27-document-current-behavior/specs/product-reviews/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/product-reviews/spec.md) | Архив требований · product-reviews |

**`openspec/changes/archive/2026-10-27-document-current-behavior/specs/rozetka-import/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/rozetka-import/spec.md) | Архив требований · rozetka-import |

**`openspec/changes/archive/2026-10-27-document-current-behavior/specs/security-access-control/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/security-access-control/spec.md) | Архив требований · security-access-control |

**`openspec/changes/archive/2026-10-27-document-current-behavior/specs/seo-routing/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/seo-routing/spec.md) | Архив требований · seo-routing |

**`openspec/changes/archive/2026-10-27-document-current-behavior/specs/testing-ci-cd/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/testing-ci-cd/spec.md) | Архив требований · testing-ci-cd |

**`openspec/changes/archive/2026-10-27-modernize-existing-tests/`**

| Файл | Назначение |
| --- | --- |
| [`design.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/design.md) | Проектное решение |
| [`proposal.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/proposal.md) | Цель изменения |
| [`tasks.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/tasks.md) | Задачи изменения |

**`openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/ci-test-discovery/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/ci-test-discovery/spec.md) | Архив требований · ci-test-discovery |

**`openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/http-integration-tests/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/http-integration-tests/spec.md) | Архив требований · http-integration-tests |

**`openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/isolated-test-environment/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/isolated-test-environment/spec.md) | Архив требований · isolated-test-environment |

**`openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/localization-coverage/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/localization-coverage/spec.md) | Архив требований · localization-coverage |

**`openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/test-classification-baseline/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/test-classification-baseline/spec.md) | Архив требований · test-classification-baseline |

**`openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/test-suite-preservation/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/test-suite-preservation/spec.md) | Архив требований · test-suite-preservation |

**`openspec/changes/archive/2026-11-16-header-auth-ux-login-modal/`**

| Файл | Назначение |
| --- | --- |
| [`design.md`](../openspec/changes/archive/2026-11-16-header-auth-ux-login-modal/design.md) | Проектное решение |
| [`proposal.md`](../openspec/changes/archive/2026-11-16-header-auth-ux-login-modal/proposal.md) | Цель изменения |
| [`tasks.md`](../openspec/changes/archive/2026-11-16-header-auth-ux-login-modal/tasks.md) | Задачи изменения |

**`openspec/changes/archive/2026-11-16-header-auth-ux-login-modal/specs/customer-auth/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-11-16-header-auth-ux-login-modal/specs/customer-auth/spec.md) | Архив требований · customer-auth |

**`openspec/changes/archive/2026-11-16-mini-cart-hover-preview/`**

| Файл | Назначение |
| --- | --- |
| [`.openspec.yaml`](../openspec/changes/archive/2026-11-16-mini-cart-hover-preview/.openspec.yaml) | Метаданные изменения OpenSpec |
| [`design.md`](../openspec/changes/archive/2026-11-16-mini-cart-hover-preview/design.md) | Проектное решение |
| [`proposal.md`](../openspec/changes/archive/2026-11-16-mini-cart-hover-preview/proposal.md) | Цель изменения |
| [`tasks.md`](../openspec/changes/archive/2026-11-16-mini-cart-hover-preview/tasks.md) | Задачи изменения |

**`openspec/changes/archive/2026-11-16-mini-cart-hover-preview/specs/cart-checkout/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-11-16-mini-cart-hover-preview/specs/cart-checkout/spec.md) | Архив требований · cart-checkout |

**`openspec/changes/archive/2026-11-16-tamir-chat-documentation-update/`**

| Файл | Назначение |
| --- | --- |
| [`.openspec.yaml`](../openspec/changes/archive/2026-11-16-tamir-chat-documentation-update/.openspec.yaml) | Метаданные изменения OpenSpec |
| [`design.md`](../openspec/changes/archive/2026-11-16-tamir-chat-documentation-update/design.md) | Проектное решение |
| [`proposal.md`](../openspec/changes/archive/2026-11-16-tamir-chat-documentation-update/proposal.md) | Цель изменения |
| [`tasks.md`](../openspec/changes/archive/2026-11-16-tamir-chat-documentation-update/tasks.md) | Задачи изменения |

**`openspec/changes/archive/2026-11-16-tamir-chat-documentation-update/specs/tamir-chat/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-11-16-tamir-chat-documentation-update/specs/tamir-chat/spec.md) | Архив требований · tamir-chat |

**`openspec/changes/archive/2026-11-16-tamir-chat-production-audit/`**

| Файл | Назначение |
| --- | --- |
| [`.openspec.yaml`](../openspec/changes/archive/2026-11-16-tamir-chat-production-audit/.openspec.yaml) | Метаданные изменения OpenSpec |
| [`design.md`](../openspec/changes/archive/2026-11-16-tamir-chat-production-audit/design.md) | Проектное решение |
| [`proposal.md`](../openspec/changes/archive/2026-11-16-tamir-chat-production-audit/proposal.md) | Цель изменения |
| [`tasks.md`](../openspec/changes/archive/2026-11-16-tamir-chat-production-audit/tasks.md) | Задачи изменения |

**`openspec/changes/archive/2026-11-16-tamir-chat-production-audit/specs/tamir-chat/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-11-16-tamir-chat-production-audit/specs/tamir-chat/spec.md) | Архив требований · tamir-chat |

**`openspec/changes/archive/2026-11-16-wishlist-favorites-system/`**

| Файл | Назначение |
| --- | --- |
| [`.openspec.yaml`](../openspec/changes/archive/2026-11-16-wishlist-favorites-system/.openspec.yaml) | Метаданные изменения OpenSpec |
| [`design.md`](../openspec/changes/archive/2026-11-16-wishlist-favorites-system/design.md) | Проектное решение |
| [`proposal.md`](../openspec/changes/archive/2026-11-16-wishlist-favorites-system/proposal.md) | Цель изменения |
| [`tasks.md`](../openspec/changes/archive/2026-11-16-wishlist-favorites-system/tasks.md) | Задачи изменения |

**`openspec/changes/archive/2026-11-16-wishlist-favorites-system/specs/wishlist/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-11-16-wishlist-favorites-system/specs/wishlist/spec.md) | Архив требований · wishlist |

**`openspec/changes/archive/2026-11-17-staging-environment-pipeline/`**

| Файл | Назначение |
| --- | --- |
| [`design.md`](../openspec/changes/archive/2026-11-17-staging-environment-pipeline/design.md) | Проектное решение |
| [`proposal.md`](../openspec/changes/archive/2026-11-17-staging-environment-pipeline/proposal.md) | Цель изменения |
| [`report.md`](../openspec/changes/archive/2026-11-17-staging-environment-pipeline/report.md) | История изменения |
| [`tasks.md`](../openspec/changes/archive/2026-11-17-staging-environment-pipeline/tasks.md) | Задачи изменения |

**`openspec/changes/archive/2026-11-17-staging-environment-pipeline/specs/staging-environment/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-11-17-staging-environment-pipeline/specs/staging-environment/spec.md) | Архив требований · staging-environment |

**`openspec/changes/archive/2026-11-17-staging-environment-pipeline/specs/testing-ci-cd/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-11-17-staging-environment-pipeline/specs/testing-ci-cd/spec.md) | Архив требований · testing-ci-cd |

**`openspec/changes/archive/2026-11-18-fix-rozetka-feed-default-url/`**

| Файл | Назначение |
| --- | --- |
| [`design.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-feed-default-url/design.md) | Проектное решение |
| [`proposal.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-feed-default-url/proposal.md) | Цель изменения |
| [`tasks.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-feed-default-url/tasks.md) | Задачи изменения |

**`openspec/changes/archive/2026-11-18-fix-rozetka-feed-default-url/specs/rozetka-import/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-feed-default-url/specs/rozetka-import/spec.md) | Архив требований · rozetka-import |

**`openspec/changes/archive/2026-11-18-fix-rozetka-sku-from-url/`**

| Файл | Назначение |
| --- | --- |
| [`design.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-sku-from-url/design.md) | Проектное решение |
| [`proposal.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-sku-from-url/proposal.md) | Цель изменения |
| [`tasks.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-sku-from-url/tasks.md) | Задачи изменения |

**`openspec/changes/archive/2026-11-18-fix-rozetka-sku-from-url/specs/rozetka-import/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-sku-from-url/specs/rozetka-import/spec.md) | Архив требований · rozetka-import |

## OpenSpec specifications

**`openspec/`**

| Файл | Назначение |
| --- | --- |
| [`config.yaml`](../openspec/config.yaml) | Настройки OpenSpec |

**`openspec/specs/`**

| Файл | Назначение |
| --- | --- |
| [`.gitkeep`](../openspec/specs/.gitkeep) | Сохранение каталога в Git |

**`openspec/specs/administration/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/administration/spec.md) | Действующие требования · administration |

**`openspec/specs/cart-checkout/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/cart-checkout/spec.md) | Действующие требования · cart-checkout |

**`openspec/specs/customer-auth/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/customer-auth/spec.md) | Действующие требования · customer-auth |

**`openspec/specs/customer-orders/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/customer-orders/spec.md) | Действующие требования · customer-orders |

**`openspec/specs/localization/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/localization/spec.md) | Действующие требования · localization |

**`openspec/specs/order-confirmation-email/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/order-confirmation-email/spec.md) | Действующие требования · order-confirmation-email |

**`openspec/specs/platform-architecture/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/platform-architecture/spec.md) | Действующие требования · platform-architecture |

**`openspec/specs/product-catalog/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/product-catalog/spec.md) | Действующие требования · product-catalog |

**`openspec/specs/product-reviews/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/product-reviews/spec.md) | Действующие требования · product-reviews |

**`openspec/specs/rozetka-import/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/rozetka-import/spec.md) | Действующие требования · rozetka-import |

**`openspec/specs/security-access-control/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/security-access-control/spec.md) | Действующие требования · security-access-control |

**`openspec/specs/seo-routing/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/seo-routing/spec.md) | Действующие требования · seo-routing |

**`openspec/specs/staging-environment/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/staging-environment/spec.md) | Действующие требования · staging-environment |

**`openspec/specs/tamir-chat/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/tamir-chat/spec.md) | Действующие требования · tamir-chat |

**`openspec/specs/testing-ci-cd/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/testing-ci-cd/spec.md) | Действующие требования · testing-ci-cd |

**`openspec/specs/testing/ci-test-discovery/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/testing/ci-test-discovery/spec.md) | Действующие требования · ci-test-discovery |

**`openspec/specs/testing/http-integration-tests/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/testing/http-integration-tests/spec.md) | Действующие требования · http-integration-tests |

**`openspec/specs/testing/isolated-test-environment/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/testing/isolated-test-environment/spec.md) | Действующие требования · isolated-test-environment |

**`openspec/specs/testing/localization-coverage/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/testing/localization-coverage/spec.md) | Действующие требования · localization-coverage |

**`openspec/specs/testing/test-classification-baseline/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/testing/test-classification-baseline/spec.md) | Действующие требования · test-classification-baseline |

**`openspec/specs/testing/test-suite-preservation/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/testing/test-suite-preservation/spec.md) | Действующие требования · test-suite-preservation |

**`openspec/specs/wishlist/`**

| Файл | Назначение |
| --- | --- |
| [`spec.md`](../openspec/specs/wishlist/spec.md) | Действующие требования · wishlist |

## Agent skills

**`.agents/skills/content-strategy/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.agents/skills/content-strategy/SKILL.md) | Правила инструмента · content-strategy |

**`.agents/skills/heading-structure/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.agents/skills/heading-structure/SKILL.md) | Правила инструмента · heading-structure |

**`.agents/skills/keyword-research/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.agents/skills/keyword-research/SKILL.md) | Правила инструмента · keyword-research |

**`.agents/skills/keyword-research/references/`**

| Файл | Назначение |
| --- | --- |
| [`category-research.md`](../.agents/skills/keyword-research/references/category-research.md) | Материалы инструмента · category-research |

**`.agents/skills/meta-description/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.agents/skills/meta-description/SKILL.md) | Правила инструмента · meta-description |

**`.agents/skills/open-graph/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.agents/skills/open-graph/SKILL.md) | Правила инструмента · open-graph |

**`.agents/skills/page-metadata/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.agents/skills/page-metadata/SKILL.md) | Правила инструмента · page-metadata |

**`.agents/skills/seo/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.agents/skills/seo/SKILL.md) | Правила инструмента · seo |

**`.agents/skills/seo-metadata-generator/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.agents/skills/seo-metadata-generator/SKILL.md) | Правила инструмента · seo-metadata-generator |

**`.agents/skills/seo-page/`**

| Файл | Назначение |
| --- | --- |
| [`LICENSE.txt`](../.agents/skills/seo-page/LICENSE.txt) | Материалы инструмента · LICENSE |
| [`SKILL.md`](../.agents/skills/seo-page/SKILL.md) | Правила инструмента · seo-page |

**`.agents/skills/seo-page/references/`**

| Файл | Назначение |
| --- | --- |
| [`quality-gates.md`](../.agents/skills/seo-page/references/quality-gates.md) | Материалы инструмента · quality-gates |

**`.agents/skills/seo-strategy/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.agents/skills/seo-strategy/SKILL.md) | Правила инструмента · seo-strategy |

**`.agents/skills/seo-strategy/templates/`**

| Файл | Назначение |
| --- | --- |
| [`project-task-tracker.md`](../.agents/skills/seo-strategy/templates/project-task-tracker.md) | Материалы инструмента · project-task-tracker |

**`.agents/skills/seo/agents/`**

| Файл | Назначение |
| --- | --- |
| [`openai.yaml`](../.agents/skills/seo/agents/openai.yaml) | Материалы инструмента · openai |

**`.agents/skills/seo/assets/`**

| Файл | Назначение |
| --- | --- |
| [`agency-plan.md`](../.agents/skills/seo/assets/agency-plan.md) | Материалы инструмента · agency-plan |
| [`ecommerce-plan.md`](../.agents/skills/seo/assets/ecommerce-plan.md) | Материалы инструмента · ecommerce-plan |
| [`generic-plan.md`](../.agents/skills/seo/assets/generic-plan.md) | Материалы инструмента · generic-plan |
| [`local-service-plan.md`](../.agents/skills/seo/assets/local-service-plan.md) | Материалы инструмента · local-service-plan |
| [`publisher-plan.md`](../.agents/skills/seo/assets/publisher-plan.md) | Материалы инструмента · publisher-plan |
| [`saas-plan.md`](../.agents/skills/seo/assets/saas-plan.md) | Материалы инструмента · saas-plan |

**`.agents/skills/seo/references/`**

| Файл | Назначение |
| --- | --- |
| [`core-web-vitals.md`](../.agents/skills/seo/references/core-web-vitals.md) | Материалы инструмента · core-web-vitals |
| [`eeat.md`](../.agents/skills/seo/references/eeat.md) | Материалы инструмента · eeat |
| [`geo-ai-search.md`](../.agents/skills/seo/references/geo-ai-search.md) | Материалы инструмента · geo-ai-search |
| [`local-seo.md`](../.agents/skills/seo/references/local-seo.md) | Материалы инструмента · local-seo |
| [`quality-gates.md`](../.agents/skills/seo/references/quality-gates.md) | Материалы инструмента · quality-gates |
| [`schema-types.md`](../.agents/skills/seo/references/schema-types.md) | Материалы инструмента · schema-types |
| [`source-code-seo.md`](../.agents/skills/seo/references/source-code-seo.md) | Материалы инструмента · source-code-seo |

**`.agents/skills/tamir-seo/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.agents/skills/tamir-seo/SKILL.md) | Правила инструмента · tamir-seo |

**`.agents/skills/title-tag/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.agents/skills/title-tag/SKILL.md) | Правила инструмента · title-tag |

**`.agents/skills/twitter-cards/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.agents/skills/twitter-cards/SKILL.md) | Правила инструмента · twitter-cards |

## OpenCode

**`.opencode/commands/`**

| Файл | Назначение |
| --- | --- |
| [`opsx-apply.md`](../.opencode/commands/opsx-apply.md) | Материалы инструмента · opsx-apply |
| [`opsx-archive.md`](../.opencode/commands/opsx-archive.md) | Материалы инструмента · opsx-archive |
| [`opsx-explore.md`](../.opencode/commands/opsx-explore.md) | Материалы инструмента · opsx-explore |
| [`opsx-propose.md`](../.opencode/commands/opsx-propose.md) | Материалы инструмента · opsx-propose |
| [`opsx-sync.md`](../.opencode/commands/opsx-sync.md) | Материалы инструмента · opsx-sync |
| [`opsx-update.md`](../.opencode/commands/opsx-update.md) | Материалы инструмента · opsx-update |

**`.opencode/skills/openspec-apply-change/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.opencode/skills/openspec-apply-change/SKILL.md) | Правила инструмента · openspec-apply-change |

**`.opencode/skills/openspec-archive-change/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.opencode/skills/openspec-archive-change/SKILL.md) | Правила инструмента · openspec-archive-change |

**`.opencode/skills/openspec-explore/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.opencode/skills/openspec-explore/SKILL.md) | Правила инструмента · openspec-explore |

**`.opencode/skills/openspec-propose/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.opencode/skills/openspec-propose/SKILL.md) | Правила инструмента · openspec-propose |

**`.opencode/skills/openspec-sync-specs/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.opencode/skills/openspec-sync-specs/SKILL.md) | Правила инструмента · openspec-sync-specs |

**`.opencode/skills/openspec-update-change/`**

| Файл | Назначение |
| --- | --- |
| [`SKILL.md`](../.opencode/skills/openspec-update-change/SKILL.md) | Правила инструмента · openspec-update-change |

## Repository root

**`./`**

| Файл | Назначение |
| --- | --- |
| [`.dockerignore`](../.dockerignore) | Исключения для контекста Docker |
| [`.env.example`](../.env.example) | Образец переменных окружения |
| [`.gitattributes`](../.gitattributes) | Правила обработки файлов Git |
| [`.gitignore`](../.gitignore) | Локальные файлы вне Git |
| [`AGENTS.md`](../AGENTS.md) | TAMIR Balkan |
| [`DEPLOY.md`](../DEPLOY.md) | TAMIR Release on VPS |
| [`LICENSE`](../LICENSE) | Лицензия |
| [`README.md`](../README.md) | TAMIR Balkan |
| [`REPAIR-NOTES.md`](../REPAIR-NOTES.md) | TAMIR Change History |
| [`docker-compose.staging.yml`](../docker-compose.staging.yml) | Службы стенда |
| [`docker-compose.yml`](../docker-compose.yml) | Локальные PostgreSQL и Redis |
| [`package-lock.json`](../package-lock.json) | Закреплённые версии зависимостей |
| [`package.json`](../package.json) | Зависимости и команды npm |
| [`start.cmd`](../start.cmd) | Запуск в Windows |
| [`stop.cmd`](../stop.cmd) | Остановка в Windows |
