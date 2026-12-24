# Repository File Index

[Снимок main после PR #164](https://github.com/Ascaronus/Tamir-Balkan/tree/46bb5a38c9b567126e2f76fce624f6ae436947c0) · 24 декабря 2026 · 711 файлов. Ссылки открывают файлы в ветке, которую вы читаете. Новые инструкции этого обновления доступны в [оглавлении](README.md).

Для поиска используйте имя файла или экспортируемой функции. В колонке справа приведены до четырёх имён экспортов, HTTP-методы либо заголовок документа. Число объявлений тестов в исходниках не равно числу выполненных тестов. Для точных результатов см. [проверки](TESTING.md).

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
- [Documentation](#documentation) — 48
- [OpenSpec archive](#openspec-archive) — 64
- [OpenSpec specifications](#openspec-specifications) — 24
- [Agent skills](#agent-skills) — 31
- [OpenCode](#opencode) — 12
- [Repository root](#repository-root) — 15

## Storefront routes

**`frontend/src/app/`**

| Файл | Ориентир |
| --- | --- |
| [`apple-icon.png`](../frontend/src/app/apple-icon.png) | Изображение |
| [`error.tsx`](../frontend/src/app/error.tsx) | StoreError |
| [`favicon.ico`](../frontend/src/app/favicon.ico) | Файл проекта |
| [`globals.css`](../frontend/src/app/globals.css) | Стили |
| [`icon.svg`](../frontend/src/app/icon.svg) | Векторное изображение |
| [`layout.tsx`](../frontend/src/app/layout.tsx) | generateMetadata, RootLayout |
| [`not-found.tsx`](../frontend/src/app/not-found.tsx) | NotFound |
| [`page.tsx`](../frontend/src/app/page.tsx) | Home |
| [`robots.ts`](../frontend/src/app/robots.ts) | robots |
| [`sitemap.ts`](../frontend/src/app/sitemap.ts) | dynamic, sitemap |

- [`frontend/src/app/[countryCode]/account/layout.tsx`](../frontend/src/app/%5BcountryCode%5D/account/layout.tsx)
- [`frontend/src/app/[countryCode]/account/page.tsx`](../frontend/src/app/%5BcountryCode%5D/account/page.tsx)

- [`frontend/src/app/[countryCode]/account/forgot-password/page.tsx`](../frontend/src/app/%5BcountryCode%5D/account/forgot-password/page.tsx)

- [`frontend/src/app/[countryCode]/account/login/page.tsx`](../frontend/src/app/%5BcountryCode%5D/account/login/page.tsx)

- [`frontend/src/app/[countryCode]/account/register/page.tsx`](../frontend/src/app/%5BcountryCode%5D/account/register/page.tsx)

- [`frontend/src/app/[countryCode]/cart/layout.tsx`](../frontend/src/app/%5BcountryCode%5D/cart/layout.tsx)
- [`frontend/src/app/[countryCode]/cart/page.tsx`](../frontend/src/app/%5BcountryCode%5D/cart/page.tsx)

- [`frontend/src/app/[countryCode]/catalog/page.tsx`](../frontend/src/app/%5BcountryCode%5D/catalog/page.tsx)

- [`frontend/src/app/[countryCode]/catalog/[categoryHandle]/page.tsx`](../frontend/src/app/%5BcountryCode%5D/catalog/%5BcategoryHandle%5D/page.tsx)

- [`frontend/src/app/[countryCode]/checkout/layout.tsx`](../frontend/src/app/%5BcountryCode%5D/checkout/layout.tsx)
- [`frontend/src/app/[countryCode]/checkout/page.tsx`](../frontend/src/app/%5BcountryCode%5D/checkout/page.tsx)

- [`frontend/src/app/[countryCode]/order/layout.tsx`](../frontend/src/app/%5BcountryCode%5D/order/layout.tsx)

- [`frontend/src/app/[countryCode]/order/[id]/page.tsx`](../frontend/src/app/%5BcountryCode%5D/order/%5Bid%5D/page.tsx)

- [`frontend/src/app/[countryCode]/products/[handle]/page.tsx`](../frontend/src/app/%5BcountryCode%5D/products/%5Bhandle%5D/page.tsx)

- [`frontend/src/app/[countryCode]/wishlist/page.tsx`](../frontend/src/app/%5BcountryCode%5D/wishlist/page.tsx)

- [`frontend/src/app/admin-entry/page.tsx`](../frontend/src/app/admin-entry/page.tsx)

- [`frontend/src/app/api/auth/login/route.ts`](../frontend/src/app/api/auth/login/route.ts)

- [`frontend/src/app/api/auth/logout/route.ts`](../frontend/src/app/api/auth/logout/route.ts)

- [`frontend/src/app/api/chat/[...path]/route.ts`](../frontend/src/app/api/chat/%5B...path%5D/route.ts)

- [`frontend/src/app/api/locale/route.ts`](../frontend/src/app/api/locale/route.ts)

- [`frontend/src/app/api/medusa/[...path]/route.ts`](../frontend/src/app/api/medusa/%5B...path%5D/route.ts)

- [`frontend/src/app/cookies/page.tsx`](../frontend/src/app/cookies/page.tsx)

- [`frontend/src/app/en/page.tsx`](../frontend/src/app/en/page.tsx)

- [`frontend/src/app/en/admin-entry/page.tsx`](../frontend/src/app/en/admin-entry/page.tsx)

- [`frontend/src/app/en/cookies/page.tsx`](../frontend/src/app/en/cookies/page.tsx)

- [`frontend/src/app/en/privacy/page.tsx`](../frontend/src/app/en/privacy/page.tsx)

- [`frontend/src/app/en/terms/page.tsx`](../frontend/src/app/en/terms/page.tsx)

- [`frontend/src/app/feeds/products-rs.xml/route.ts`](../frontend/src/app/feeds/products-rs.xml/route.ts)

- [`frontend/src/app/privacy/page.tsx`](../frontend/src/app/privacy/page.tsx)

- [`frontend/src/app/rs/page.tsx`](../frontend/src/app/rs/page.tsx)

- [`frontend/src/app/terms/page.tsx`](../frontend/src/app/terms/page.tsx)

## Storefront components

**`frontend/src/components/auth/`**

| Файл | Ориентир |
| --- | --- |
| [`AccountPageClient.tsx`](../frontend/src/components/auth/AccountPageClient.tsx) | AccountPageClient |
| [`AccountProfileForm.tsx`](../frontend/src/components/auth/AccountProfileForm.tsx) | AccountProfileForm |
| [`AdminEntry.tsx`](../frontend/src/components/auth/AdminEntry.tsx) | AdminEntry |
| [`AdminPanelLink.tsx`](../frontend/src/components/auth/AdminPanelLink.tsx) | AdminPanelLink |
| [`AuthProvider.tsx`](../frontend/src/components/auth/AuthProvider.tsx) | AuthProvider, useAuth |
| [`HeaderAccount.tsx`](../frontend/src/components/auth/HeaderAccount.tsx) | HeaderAccount, HeaderAccountControl |
| [`LoginDialog.tsx`](../frontend/src/components/auth/LoginDialog.tsx) | LoginDialog |
| [`LoginForm.tsx`](../frontend/src/components/auth/LoginForm.tsx) | LoginForm |
| [`OrderHistoryDetails.tsx`](../frontend/src/components/auth/OrderHistoryDetails.tsx) | OrderHistoryDetails |
| [`PasswordResetForm.tsx`](../frontend/src/components/auth/PasswordResetForm.tsx) | PasswordResetForm |
| [`RegisterForm.tsx`](../frontend/src/components/auth/RegisterForm.tsx) | RegisterForm |

- [`frontend/src/components/banners/HomepageBanners.tsx`](../frontend/src/components/banners/HomepageBanners.tsx)

**`frontend/src/components/cart/`**

| Файл | Ориентир |
| --- | --- |
| [`AddToCartButton.tsx`](../frontend/src/components/cart/AddToCartButton.tsx) | AddToCartButton |
| [`AddedToCartDialog.tsx`](../frontend/src/components/cart/AddedToCartDialog.tsx) | AddedProductDisplay, CartAddition, AddedToCartDialog |
| [`CartLink.tsx`](../frontend/src/components/cart/CartLink.tsx) | CartLink |
| [`CartPageClient.tsx`](../frontend/src/components/cart/CartPageClient.tsx) | CartPageClient |
| [`CartPreview.tsx`](../frontend/src/components/cart/CartPreview.tsx) | CartPreview, CartPreviewControl, CartPreviewContents |
| [`CartProvider.tsx`](../frontend/src/components/cart/CartProvider.tsx) | CartProvider, useCart |
| [`useLocalizedCart.ts`](../frontend/src/components/cart/useLocalizedCart.ts) | useLocalizedCart, useLocalizedCartState |

**`frontend/src/components/chat/`**

| Файл | Ориентир |
| --- | --- |
| [`ChatWidget.tsx`](../frontend/src/components/chat/ChatWidget.tsx) | ChatWidget |
| [`chat-client.ts`](../frontend/src/components/chat/chat-client.ts) | Conversation, ChatMessage, WidgetConfig, chatRequest … |
| [`chat.css`](../frontend/src/components/chat/chat.css) | Стили |

- [`frontend/src/components/checkout/CheckoutPageClient.tsx`](../frontend/src/components/checkout/CheckoutPageClient.tsx)
- [`frontend/src/components/checkout/OrderConfirmation.tsx`](../frontend/src/components/checkout/OrderConfirmation.tsx)

**`frontend/src/components/i18n/`**

| Файл | Ориентир |
| --- | --- |
| [`LanguagePaths.tsx`](../frontend/src/components/i18n/LanguagePaths.tsx) | LanguagePaths, useLanguagePaths |
| [`LanguageSwitcher.tsx`](../frontend/src/components/i18n/LanguageSwitcher.tsx) | LanguageSwitcher |
| [`LocaleProvider.tsx`](../frontend/src/components/i18n/LocaleProvider.tsx) | LocaleProvider, useLocaleContext, useTranslations |
| [`LocalizedLink.tsx`](../frontend/src/components/i18n/LocalizedLink.tsx) | LocalizedLink |
| [`useLocalizedRouter.ts`](../frontend/src/components/i18n/useLocalizedRouter.ts) | useLocalizedRouter |

- [`frontend/src/components/privacy/CookieConsent.tsx`](../frontend/src/components/privacy/CookieConsent.tsx)

**`frontend/src/components/product/`**

| Файл | Ориентир |
| --- | --- |
| [`ProductAttributes.tsx`](../frontend/src/components/product/ProductAttributes.tsx) | ProductAttributes |
| [`ProductDelivery.tsx`](../frontend/src/components/product/ProductDelivery.tsx) | ProductDelivery |
| [`ProductDetails.tsx`](../frontend/src/components/product/ProductDetails.tsx) | ProductDetails |
| [`RelatedProducts.tsx`](../frontend/src/components/product/RelatedProducts.tsx) | RelatedProducts |
| [`useImageSwipe.ts`](../frontend/src/components/product/useImageSwipe.ts) | useImageSwipe |

- [`frontend/src/components/reviews/ProductReviews.tsx`](../frontend/src/components/reviews/ProductReviews.tsx)
- [`frontend/src/components/reviews/Stars.tsx`](../frontend/src/components/reviews/Stars.tsx)

- [`frontend/src/components/security/Captcha.tsx`](../frontend/src/components/security/Captcha.tsx)

**`frontend/src/components/store/`**

| Файл | Ориентир |
| --- | --- |
| [`CatalogClient.tsx`](../frontend/src/components/store/CatalogClient.tsx) | CatalogClient |
| [`CatalogFilters.tsx`](../frontend/src/components/store/CatalogFilters.tsx) | CatalogFilters |
| [`CategoryNavigation.tsx`](../frontend/src/components/store/CategoryNavigation.tsx) | CategoryProvider, CategoryNavigation |
| [`ColorSwatch.tsx`](../frontend/src/components/store/ColorSwatch.tsx) | ColorSwatch |
| [`DesignIcon.tsx`](../frontend/src/components/store/DesignIcon.tsx) | DesignIcon |
| [`ProductCard.tsx`](../frontend/src/components/store/ProductCard.tsx) | ProductCard |
| [`ProductImage.tsx`](../frontend/src/components/store/ProductImage.tsx) | ProductImage |
| [`ShopHeader.tsx`](../frontend/src/components/store/ShopHeader.tsx) | ShopHeader |
| [`ShopSidebar.tsx`](../frontend/src/components/store/ShopSidebar.tsx) | ShopSidebar |
| [`StoreFooter.tsx`](../frontend/src/components/store/StoreFooter.tsx) | StoreFooter |
| [`StoreProviders.tsx`](../frontend/src/components/store/StoreProviders.tsx) | StoreProviders |
| [`StoreShell.tsx`](../frontend/src/components/store/StoreShell.tsx) | StoreShell |

**`frontend/src/components/wishlist/`**

| Файл | Ориентир |
| --- | --- |
| [`FavoriteButton.tsx`](../frontend/src/components/wishlist/FavoriteButton.tsx) | HeartIcon, FavoriteButton |
| [`WishlistLink.tsx`](../frontend/src/components/wishlist/WishlistLink.tsx) | WishlistLink |
| [`WishlistPage.tsx`](../frontend/src/components/wishlist/WishlistPage.tsx) | WishlistPage |
| [`WishlistProvider.tsx`](../frontend/src/components/wishlist/WishlistProvider.tsx) | WishlistProvider, useWishlist |

## Storefront services

**`frontend/src/lib/`**

| Файл | Ориентир |
| --- | --- |
| [`dialog-backdrop.ts`](../frontend/src/lib/dialog-backdrop.ts) | trackDialogBackdropPress, dismissDialogFromBackdrop |
| [`format-money.ts`](../frontend/src/lib/format-money.ts) | formatMoney |
| [`guard-headers.ts`](../frontend/src/lib/guard-headers.ts) | GUARD_SERVICE_HEADER, guardServiceToken, guardServiceHeaders |
| [`medusa.ts`](../frontend/src/lib/medusa.ts) | MEDUSA_BACKEND_URL, sdk |
| [`product-image.ts`](../frontend/src/lib/product-image.ts) | normalizeImageUrl, getImagesForVariant, getStoreProductImageUrl |
| [`seo.ts`](../frontend/src/lib/seo.ts) | SEARCHABLE_HOSTS, ROBOTS_NOINDEX_TAG, PUBLIC_SITE_ORIGIN, hostBlocksSearchEngines … |

**`frontend/src/lib/auth/`**

| Файл | Ориентир |
| --- | --- |
| [`auth-client.ts`](../frontend/src/lib/auth/auth-client.ts) | retrieveCustomer, login, RegistrationChallenge, requestRegistrationCode … |
| [`auth-storage.ts`](../frontend/src/lib/auth/auth-storage.ts) | clearAuthToken |
| [`customer-display-name.ts`](../frontend/src/lib/auth/customer-display-name.ts) | customerDisplayName |
| [`password-reset-client.ts`](../frontend/src/lib/auth/password-reset-client.ts) | requestPasswordReset, resetPassword |
| [`profile-fields.ts`](../frontend/src/lib/auth/profile-fields.ts) | ProfileFields, profileErrors |
| [`registration-fields.ts`](../frontend/src/lib/auth/registration-fields.ts) | normalizePhone, formatPhone, registrationCities, RegistrationFields … |
| [`registration-flow.ts`](../frontend/src/lib/auth/registration-flow.ts) | completeRegistration |
| [`session.ts`](../frontend/src/lib/auth/session.ts) | CUSTOMER_SESSION_COOKIE, isSessionToken, sessionMaxAgeSeconds, setSessionCookie … |

**`frontend/src/lib/banners/shared/`**

| Файл | Ориентир |
| --- | --- |
| [`banner-carousel.css`](../frontend/src/lib/banners/shared/banner-carousel.css) | Стили |
| [`banner-carousel.tsx`](../frontend/src/lib/banners/shared/banner-carousel.tsx) | swipeDirection, BannerCarousel |
| [`banner-model.ts`](../frontend/src/lib/banners/shared/banner-model.ts) | BannerLocale, BannerText, Banner, Carousel … |

**`frontend/src/lib/cart/`**

| Файл | Ориентир |
| --- | --- |
| [`cart-client.ts`](../frontend/src/lib/cart/cart-client.ts) | Cart, CartStockError, getVariantStock, getOrCreateCart … |
| [`cart-storage.ts`](../frontend/src/lib/cart/cart-storage.ts) | getStoredCartId, setStoredCartId, clearStoredCartId |
| [`display.ts`](../frontend/src/lib/cart/display.ts) | cartLineTotal, cartProductsTotal, cartLineHref |
| [`localized-cart.ts`](../frontend/src/lib/cart/localized-cart.ts) | localizeCart |
| [`preview-interaction.ts`](../frontend/src/lib/cart/preview-interaction.ts) | CartPreviewInteraction, cartPreviewPosition |
| [`reorder.ts`](../frontend/src/lib/cart/reorder.ts) | ReorderItem, reorderTargets, applyReorder |
| [`useVariantStock.ts`](../frontend/src/lib/cart/useVariantStock.ts) | useVariantStock |

**`frontend/src/lib/checkout/`**

| Файл | Ориентир |
| --- | --- |
| [`apply-customer.ts`](../frontend/src/lib/checkout/apply-customer.ts) | CheckoutFormValues, normalizeCountryCode, customerHasSavedAddressRecord, getDefaultAddressId … |
| [`checkout-client.ts`](../frontend/src/lib/checkout/checkout-client.ts) | listShippingOptions, setCartAddresses, setShippingMethod, listPaymentProviders … |
| [`checkout-fields.ts`](../frontend/src/lib/checkout/checkout-fields.ts) | CheckoutFields, checkoutErrors |
| [`receipt.ts`](../frontend/src/lib/checkout/receipt.ts) | OrderReceipt, saveReceipt, readReceipt |
| [`shipping-method-name.ts`](../frontend/src/lib/checkout/shipping-method-name.ts) | shippingMethodName |

- [`frontend/src/lib/geo/geo-country.ts`](../frontend/src/lib/geo/geo-country.ts)

**`frontend/src/lib/i18n/`**

| Файл | Ориентир |
| --- | --- |
| [`config.ts`](../frontend/src/lib/i18n/config.ts) | LOCALE_COOKIE, locales, Locale, defaultLocale … |
| [`content.ts`](../frontend/src/lib/i18n/content.ts) | localizedText, optionLabel |
| [`locale-scroll.ts`](../frontend/src/lib/i18n/locale-scroll.ts) | navigateWithLocaleScroll, restoreLocaleScroll |
| [`messages.ts`](../frontend/src/lib/i18n/messages.ts) | Messages, getMessages |
| [`paths.ts`](../frontend/src/lib/i18n/paths.ts) | internalStorePath, localizedPath, productHandle, productPath … |
| [`server.ts`](../frontend/src/lib/i18n/server.ts) | getLocale, getTranslations |
| [`translator.ts`](../frontend/src/lib/i18n/translator.ts) | TranslateFn, createTranslator |

- [`frontend/src/lib/legal/content.ts`](../frontend/src/lib/legal/content.ts)
- [`frontend/src/lib/legal/seller.ts`](../frontend/src/lib/legal/seller.ts)

- [`frontend/src/lib/privacy/consent.ts`](../frontend/src/lib/privacy/consent.ts)

**`frontend/src/lib/reviews/`**

| Файл | Ориентир |
| --- | --- |
| [`client.ts`](../frontend/src/lib/reviews/client.ts) | Review, ReviewList, Summary, reviewRequest … |
| [`rating.ts`](../frontend/src/lib/reviews/rating.ts) | displayRating, starFill, reviewCollapsed |
| [`server.ts`](../frontend/src/lib/reviews/server.ts) | reviewSummaries, productReviews |

**`frontend/src/lib/seo/`**

| Файл | Ориентир |
| --- | --- |
| [`catalog.ts`](../frontend/src/lib/seo/catalog.ts) | categoryMetaDescription, categoryIntroParagraphs, CategoryJsonLdInput, categoryJsonLd |
| [`description.ts`](../frontend/src/lib/seo/description.ts) | sentenceDescription, productMetaDescription |
| [`editorial-data.ts`](../frontend/src/lib/seo/editorial-data.ts) | editorialData |
| [`editorial.ts`](../frontend/src/lib/seo/editorial.ts) | sourceHash, reviewedCopy |
| [`product.ts`](../frontend/src/lib/seo/product.ts) | productBrand, validGtin, productJsonLd |

**`frontend/src/lib/store/`**

| Файл | Ориентир |
| --- | --- |
| [`banners.ts`](../frontend/src/lib/store/banners.ts) | homepageBanners |
| [`catalog.ts`](../frontend/src/lib/store/catalog.ts) | catalogSorts, CatalogSort, Facet, CatalogProduct … |
| [`categories.ts`](../frontend/src/lib/store/categories.ts) | listStoreProductCategories, getStoreProductCategoryById, getStoreProductCategoryByHandle |
| [`category-url.ts`](../frontend/src/lib/store/category-url.ts) | categoryHandle, categoryPath, matchesCategoryHandle, categoryRedirectPath |
| [`commerce.ts`](../frontend/src/lib/store/commerce.ts) | stockLimit, canPurchase, stableItems, requireQuantity … |
| [`fetch-timeout.ts`](../frontend/src/lib/store/fetch-timeout.ts) | STORE_FETCH_TIMEOUT_MS, TimedSignal, timedSignal |
| [`home-redirect.ts`](../frontend/src/lib/store/home-redirect.ts) | getHomeRedirectPath |
| [`product-delivery.ts`](../frontend/src/lib/store/product-delivery.ts) | DeliveryOption, ProductDelivery, getProductDelivery |
| [`products.ts`](../frontend/src/lib/store/products.ts) | listProductsByCountry |
| [`regions.ts`](../frontend/src/lib/store/regions.ts) | listRegions, getRegionByCountry |
| [`search-params.ts`](../frontend/src/lib/store/search-params.ts) | CatalogQuery, queryText, normalizeCatalogQuery |
| [`wishlist-state.ts`](../frontend/src/lib/store/wishlist-state.ts) | WishlistSnapshot, WishlistApi, WishlistState |

## Storefront tests

**`frontend/tests/`**

| Файл | Ориентир |
| --- | --- |
| [`account-recovery.test.mjs`](../frontend/tests/account-recovery.test.mjs) | Объявления test, it и describe — 4 |
| [`admin-option-translations.test.mjs`](../frontend/tests/admin-option-translations.test.mjs) | Объявления test, it и describe — 7 |
| [`admin-panel-link.test.mjs`](../frontend/tests/admin-panel-link.test.mjs) | Объявления test, it и describe — 2 |
| [`banner-admin.test.mjs`](../frontend/tests/banner-admin.test.mjs) | Объявления test, it и describe — 13 |
| [`banner-carousel.test.mjs`](../frontend/tests/banner-carousel.test.mjs) | Объявления test, it и describe — 9 |
| [`banner-device-preview.test.mjs`](../frontend/tests/banner-device-preview.test.mjs) | Объявления test, it и describe — 2 |
| [`browser-locale.test.mjs`](../frontend/tests/browser-locale.test.mjs) | Объявления test, it и describe — 5 |
| [`cart-client.test.mjs`](../frontend/tests/cart-client.test.mjs) | Объявления test, it и describe — 12 |
| [`cart-confirmation.test.mjs`](../frontend/tests/cart-confirmation.test.mjs) | Объявления test, it и describe — 5 |
| [`cart-decrease-stock.test.mjs`](../frontend/tests/cart-decrease-stock.test.mjs) | Объявления test, it и describe — 3 |
| [`cart-preview.test.mjs`](../frontend/tests/cart-preview.test.mjs) | Объявления test, it и describe — 12 |
| [`cart-remove.test.mjs`](../frontend/tests/cart-remove.test.mjs) | Объявления test, it и describe — 4 |
| [`catalog-pagination.test.mjs`](../frontend/tests/catalog-pagination.test.mjs) | Объявления test, it и describe — 3 |
| [`catalog-translations.test.mjs`](../frontend/tests/catalog-translations.test.mjs) | Объявления test, it и describe — 5 |
| [`catalog-ui.test.mjs`](../frontend/tests/catalog-ui.test.mjs) | Объявления test, it и describe — 7 |
| [`checkout-fields.test.mjs`](../frontend/tests/checkout-fields.test.mjs) | Объявления test, it и describe — 10 |
| [`commerce.test.mjs`](../frontend/tests/commerce.test.mjs) | Объявления test, it и describe — 12 |
| [`cookie-consent.test.mjs`](../frontend/tests/cookie-consent.test.mjs) | Объявления test, it и describe — 11 |
| [`customer-cart.test.mjs`](../frontend/tests/customer-cart.test.mjs) | Объявления test, it и describe — 3 |
| [`dialog-backdrop.test.mjs`](../frontend/tests/dialog-backdrop.test.mjs) | Объявления test, it и describe — 5 |
| [`editorial.test.mjs`](../frontend/tests/editorial.test.mjs) | Объявления test, it и describe — 3 |
| [`english-routing.test.mjs`](../frontend/tests/english-routing.test.mjs) | Объявления test, it и describe — 15 |
| [`header-authentication.test.mjs`](../frontend/tests/header-authentication.test.mjs) | Объявления test, it и describe — 20 |
| [`locale-scroll.test.mjs`](../frontend/tests/locale-scroll.test.mjs) | Объявления test, it и describe — 5 |
| [`localized-cart.test.mjs`](../frontend/tests/localized-cart.test.mjs) | Объявления test, it и describe — 5 |
| [`order-history.test.mjs`](../frontend/tests/order-history.test.mjs) | Объявления test, it и describe — 2 |
| [`password-reset-captcha.test.mjs`](../frontend/tests/password-reset-captcha.test.mjs) | Объявления test, it и describe — 3 |
| [`product-attributes.test.mjs`](../frontend/tests/product-attributes.test.mjs) | Объявления test, it и describe — 4 |
| [`product-card-colors.test.mjs`](../frontend/tests/product-card-colors.test.mjs) | Объявления test, it и describe — 6 |
| [`product-delivery.test.mjs`](../frontend/tests/product-delivery.test.mjs) | Объявления test, it и describe — 3 |
| [`product-feed.test.mjs`](../frontend/tests/product-feed.test.mjs) | Объявления test, it и describe — 2 |
| [`product-gallery-swipe.test.mjs`](../frontend/tests/product-gallery-swipe.test.mjs) | Объявления test, it и describe — 9 |
| [`product-reviews.test.mjs`](../frontend/tests/product-reviews.test.mjs) | Объявления test, it и describe — 12 |
| [`product-schema.test.mjs`](../frontend/tests/product-schema.test.mjs) | Объявления test, it и describe — 10 |
| [`profile-fields.test.mjs`](../frontend/tests/profile-fields.test.mjs) | Объявления test, it и describe — 2 |
| [`registration-activation.test.mjs`](../frontend/tests/registration-activation.test.mjs) | Объявления test, it и describe — 4 |
| [`registration-cleanup.test.mjs`](../frontend/tests/registration-cleanup.test.mjs) | Объявления test, it и describe — 3 |
| [`registration-code-ui.test.mjs`](../frontend/tests/registration-code-ui.test.mjs) | Объявления test, it и describe — 2 |
| [`registration-fields.test.mjs`](../frontend/tests/registration-fields.test.mjs) | Объявления test, it и describe — 2 |
| [`registration.test.mjs`](../frontend/tests/registration.test.mjs) | Объявления test, it и describe — 6 |
| [`reorder-import.test.mjs`](../frontend/tests/reorder-import.test.mjs) | Объявления test, it и describe — 6 |
| [`review-collapse.test.mjs`](../frontend/tests/review-collapse.test.mjs) | Объявления test, it и describe — 1 |
| [`review-regressions.test.mjs`](../frontend/tests/review-regressions.test.mjs) | Объявления test, it и describe — 5 |
| [`security-headers.test.mjs`](../frontend/tests/security-headers.test.mjs) | Объявления test, it и describe — 10 |
| [`seo.test.mjs`](../frontend/tests/seo.test.mjs) | Объявления test, it и describe — 26 |
| [`shipping-method-name.test.mjs`](../frontend/tests/shipping-method-name.test.mjs) | Объявления test, it и describe — 2 |
| [`stable-updates.test.mjs`](../frontend/tests/stable-updates.test.mjs) | Объявления test, it и describe — 6 |
| [`store-fetch-cache.test.mjs`](../frontend/tests/store-fetch-cache.test.mjs) | Объявления test, it и describe — 4 |
| [`store-fetch-timeout.test.mjs`](../frontend/tests/store-fetch-timeout.test.mjs) | Объявления test, it и describe — 4 |
| [`store-header.test.mjs`](../frontend/tests/store-header.test.mjs) | Объявления test, it и describe — 2 |
| [`tamir-chat.test.mjs`](../frontend/tests/tamir-chat.test.mjs) | Объявления test, it и describe — 18 |
| [`variant-stock.test.mjs`](../frontend/tests/variant-stock.test.mjs) | Объявления test, it и describe — 1 |
| [`wishlist.test.mjs`](../frontend/tests/wishlist.test.mjs) | Объявления test, it и describe — 7 |

## Storefront configuration and assets

**`frontend/`**

| Файл | Ориентир |
| --- | --- |
| [`.env.example`](../frontend/.env.example) | Шаблон переменных |
| [`.gitignore`](../frontend/.gitignore) | Файл проекта |
| [`AGENTS.md`](../frontend/AGENTS.md) | This is NOT the Next.js you know |
| [`CLAUDE.md`](../frontend/CLAUDE.md) | Файл проекта |
| [`README.md`](../frontend/README.md) | TAMIR storefront |
| [`eslint.config.mjs`](../frontend/eslint.config.mjs) | Внутренний код или реэкспорт |
| [`next.config.ts`](../frontend/next.config.ts) | Внутренний код или реэкспорт |
| [`package-lock.json`](../frontend/package-lock.json) | Данные или конфигурация |
| [`package.json`](../frontend/package.json) | Данные или конфигурация |
| [`postcss.config.mjs`](../frontend/postcss.config.mjs) | Внутренний код или реэкспорт |
| [`tsconfig.json`](../frontend/tsconfig.json) | Данные или конфигурация |

- [`frontend/public/log.png`](../frontend/public/log.png)
- [`frontend/public/tamir-logo.png`](../frontend/public/tamir-logo.png)

**`frontend/public/design/`**

| Файл | Ориентир |
| --- | --- |
| [`bag.svg`](../frontend/public/design/bag.svg) | Векторное изображение |
| [`close.svg`](../frontend/public/design/close.svg) | Векторное изображение |
| [`down.svg`](../frontend/public/design/down.svg) | Векторное изображение |
| [`downvote.svg`](../frontend/public/design/downvote.svg) | Векторное изображение |
| [`filter.svg`](../frontend/public/design/filter.svg) | Векторное изображение |
| [`mail.svg`](../frontend/public/design/mail.svg) | Векторное изображение |
| [`menu.svg`](../frontend/public/design/menu.svg) | Векторное изображение |
| [`search.svg`](../frontend/public/design/search.svg) | Векторное изображение |
| [`star.svg`](../frontend/public/design/star.svg) | Векторное изображение |
| [`tamir-family-winter.webp`](../frontend/public/design/tamir-family-winter.webp) | Файл проекта |
| [`telegram.svg`](../frontend/public/design/telegram.svg) | Векторное изображение |
| [`upvote.svg`](../frontend/public/design/upvote.svg) | Векторное изображение |
| [`user.svg`](../frontend/public/design/user.svg) | Векторное изображение |
| [`viber.svg`](../frontend/public/design/viber.svg) | Векторное изображение |
| [`whatsapp.svg`](../frontend/public/design/whatsapp.svg) | Векторное изображение |

- [`frontend/public/design/wishlist/heart-filled.svg`](../frontend/public/design/wishlist/heart-filled.svg)
- [`frontend/public/design/wishlist/heart-outline.svg`](../frontend/public/design/wishlist/heart-outline.svg)

- [`frontend/public/icons/cart/close.svg`](../frontend/public/icons/cart/close.svg)
- [`frontend/public/icons/cart/success.svg`](../frontend/public/icons/cart/success.svg)

- [`frontend/src/proxy.ts`](../frontend/src/proxy.ts)

- [`frontend/src/messages/en.json`](../frontend/src/messages/en.json)
- [`frontend/src/messages/sr.json`](../frontend/src/messages/sr.json)

**`frontend/test-support/`**

| Файл | Ориентир |
| --- | --- |
| [`component-harness.mjs`](../frontend/test-support/component-harness.mjs) | load, hooks, find |
| [`register.mjs`](../frontend/test-support/register.mjs) | Внутренний код или реэкспорт |
| [`typescript-loader.mjs`](../frontend/test-support/typescript-loader.mjs) | load, resolve |
| [`verify-localized-routes.mjs`](../frontend/test-support/verify-localized-routes.mjs) | Внутренний код или реэкспорт |

## Admin interface

**`backend/src/admin/`**

| Файл | Ориентир |
| --- | --- |
| [`README.md`](../backend/src/admin/README.md) | TAMIR Admin Extensions |
| [`tsconfig.json`](../backend/src/admin/tsconfig.json) | Данные или конфигурация |
| [`vite-env.d.ts`](../backend/src/admin/vite-env.d.ts) | Внутренний код или реэкспорт |

**`backend/src/admin/assets/`**

| Файл | Ориентир |
| --- | --- |
| [`OFL-Manrope.txt`](../backend/src/admin/assets/OFL-Manrope.txt) | Файл проекта |
| [`manrope-latin-ext.woff2`](../backend/src/admin/assets/manrope-latin-ext.woff2) | Шрифт |
| [`manrope-latin.woff2`](../backend/src/admin/assets/manrope-latin.woff2) | Шрифт |

**`backend/src/admin/components/`**

| Файл | Ориентир |
| --- | --- |
| [`assigned-admin-badge.tsx`](../backend/src/admin/components/assigned-admin-badge.tsx) | BadgeScope, BadgeEmail, DetailEmail |
| [`staff-activity.tsx`](../backend/src/admin/components/staff-activity.tsx) | StaffActivity |
| [`staff-role.tsx`](../backend/src/admin/components/staff-role.tsx) | useStaffViewer, useAppointedStaff, StaffBoundary |

**`backend/src/admin/decimal/`**

| Файл | Ориентир |
| --- | --- |
| [`currency-input.tsx`](../backend/src/admin/decimal/currency-input.tsx) | LegacyDecimalInput |
| [`number.ts`](../backend/src/admin/decimal/number.ts) | parseDecimal, optionalDecimal, nullableDecimal, normalizeDecimalDraft |
| [`vendor.d.ts`](../backend/src/admin/decimal/vendor.d.ts) | Внутренний код или реэкспорт |

- [`backend/src/admin/i18n/README.md`](../backend/src/admin/i18n/README.md)
- [`backend/src/admin/i18n/index.ts`](../backend/src/admin/i18n/index.ts)

- [`backend/src/admin/lib/option-translations.ts`](../backend/src/admin/lib/option-translations.ts)

**`backend/src/admin/routes/homepage-banners/`**

| Файл | Ориентир |
| --- | --- |
| [`banners.css`](../backend/src/admin/routes/homepage-banners/banners.css) | Стили |
| [`device-preview.tsx`](../backend/src/admin/routes/homepage-banners/device-preview.tsx) | previewGutter, DevicePreview |
| [`page.tsx`](../backend/src/admin/routes/homepage-banners/page.tsx) | sameBannerContent, HomepageBanners, config |

- [`backend/src/admin/routes/product-feeds/feed.css`](../backend/src/admin/routes/product-feeds/feed.css)
- [`backend/src/admin/routes/product-feeds/page.tsx`](../backend/src/admin/routes/product-feeds/page.tsx)

- [`backend/src/admin/routes/reviews/page.tsx`](../backend/src/admin/routes/reviews/page.tsx)

- [`backend/src/admin/routes/rozetka/page.tsx`](../backend/src/admin/routes/rozetka/page.tsx)
- [`backend/src/admin/routes/rozetka/rozetka.css`](../backend/src/admin/routes/rozetka/rozetka.css)

**`backend/src/admin/routes/tamir-chat/`**

| Файл | Ориентир |
| --- | --- |
| [`chat-admin.css`](../backend/src/admin/routes/tamir-chat/chat-admin.css) | Стили |
| [`order-notifications.tsx`](../backend/src/admin/routes/tamir-chat/order-notifications.tsx) | OrderNotifications |
| [`page.tsx`](../backend/src/admin/routes/tamir-chat/page.tsx) | TamirChat, config |
| [`settings.tsx`](../backend/src/admin/routes/tamir-chat/settings.tsx) | request, Toggle, Choice, Settings |

**`backend/src/admin/widgets/`**

| Файл | Ориентир |
| --- | --- |
| [`customer-staff-activity.tsx`](../backend/src/admin/widgets/customer-staff-activity.tsx) | CustomerActivity, config |
| [`customer-staff-link.tsx`](../backend/src/admin/widgets/customer-staff-link.tsx) | CustomerStaffLink, config |
| [`product-localized-url.tsx`](../backend/src/admin/widgets/product-localized-url.tsx) | ProductLocalizedUrl, config |
| [`product-option-translation-status.tsx`](../backend/src/admin/widgets/product-option-translation-status.tsx) | ProductOptionTranslationStatus, config |
| [`product-option-translations.tsx`](../backend/src/admin/widgets/product-option-translations.tsx) | ProductOptionTranslations, config |
| [`staff-activity.tsx`](../backend/src/admin/widgets/staff-activity.tsx) | UserActivity, config |

## Medusa routes

**`backend/src/api/`**

| Файл | Ориентир |
| --- | --- |
| [`README.md`](../backend/src/api/README.md) | TAMIR Custom API |
| [`guard.ts`](../backend/src/api/guard.ts) | GUARD_COOKIE_NAME, guardEnabled, clientIpForGuard, requestPathForGuard … |
| [`middlewares.ts`](../backend/src/api/middlewares.ts) | Внутренний код или реэкспорт |

- [`backend/src/api/admin/assigned-admin-badges/route.ts`](../backend/src/api/admin/assigned-admin-badges/route.ts)

- [`backend/src/api/admin/custom/route.ts`](../backend/src/api/admin/custom/route.ts)

- [`backend/src/api/admin/customers/[id]/staff-link/route.ts`](../backend/src/api/admin/customers/%5Bid%5D/staff-link/route.ts)

- [`backend/src/api/admin/homepage-banners/route.ts`](../backend/src/api/admin/homepage-banners/route.ts)

- [`backend/src/api/admin/homepage-banners/media/route.ts`](../backend/src/api/admin/homepage-banners/media/route.ts)

- [`backend/src/api/admin/orders/[id]/telegram-delivery/route.ts`](../backend/src/api/admin/orders/%5Bid%5D/telegram-delivery/route.ts)

- [`backend/src/api/admin/product-feeds/route.ts`](../backend/src/api/admin/product-feeds/route.ts)

- [`backend/src/api/admin/products/[id]/localized-url/route.ts`](../backend/src/api/admin/products/%5Bid%5D/localized-url/route.ts)

- [`backend/src/api/admin/products/[id]/option-translations/translate/route.ts`](../backend/src/api/admin/products/%5Bid%5D/option-translations/translate/route.ts)

- [`backend/src/api/admin/reviews/route.ts`](../backend/src/api/admin/reviews/route.ts)

- [`backend/src/api/admin/reviews/[id]/route.ts`](../backend/src/api/admin/reviews/%5Bid%5D/route.ts)

- [`backend/src/api/admin/rozetka/route.ts`](../backend/src/api/admin/rozetka/route.ts)

- [`backend/src/api/admin/rozetka/import/route.ts`](../backend/src/api/admin/rozetka/import/route.ts)

- [`backend/src/api/admin/rozetka/settings/route.ts`](../backend/src/api/admin/rozetka/settings/route.ts)

- [`backend/src/api/admin/rozetka/translate/route.ts`](../backend/src/api/admin/rozetka/translate/route.ts)

- [`backend/src/api/admin/staff-activity/route.ts`](../backend/src/api/admin/staff-activity/route.ts)

- [`backend/src/api/admin/staff-activity/visits/route.ts`](../backend/src/api/admin/staff-activity/visits/route.ts)

- [`backend/src/api/admin/tamir-chat/[action]/route.ts`](../backend/src/api/admin/tamir-chat/%5Baction%5D/route.ts)

- [`backend/src/api/feeds/products-rs/route.ts`](../backend/src/api/feeds/products-rs/route.ts)

- [`backend/src/api/hooks/tamir-chat/route.ts`](../backend/src/api/hooks/tamir-chat/route.ts)

- [`backend/src/api/store/catalog/products/route.ts`](../backend/src/api/store/catalog/products/route.ts)

- [`backend/src/api/store/chat/[action]/route.ts`](../backend/src/api/store/chat/%5Baction%5D/route.ts)

- [`backend/src/api/store/chat/stream/route.ts`](../backend/src/api/store/chat/stream/route.ts)

- [`backend/src/api/store/custom/route.ts`](../backend/src/api/store/custom/route.ts)

- [`backend/src/api/store/customer-admin-link/route.ts`](../backend/src/api/store/customer-admin-link/route.ts)

- [`backend/src/api/store/customer-admin-session/route.ts`](../backend/src/api/store/customer-admin-session/route.ts)

- [`backend/src/api/store/customer-cart/route.ts`](../backend/src/api/store/customer-cart/route.ts)

- [`backend/src/api/store/homepage-banners/route.ts`](../backend/src/api/store/homepage-banners/route.ts)

- [`backend/src/api/store/password-reset/start/route.ts`](../backend/src/api/store/password-reset/start/route.ts)

- [`backend/src/api/store/password-reset/verify/route.ts`](../backend/src/api/store/password-reset/verify/route.ts)

- [`backend/src/api/store/product-delivery/route.ts`](../backend/src/api/store/product-delivery/route.ts)

- [`backend/src/api/store/product-redirects/[handle]/route.ts`](../backend/src/api/store/product-redirects/%5Bhandle%5D/route.ts)

- [`backend/src/api/store/products/route.ts`](../backend/src/api/store/products/route.ts)

- [`backend/src/api/store/registration/start/route.ts`](../backend/src/api/store/registration/start/route.ts)

- [`backend/src/api/store/registration/verify/route.ts`](../backend/src/api/store/registration/verify/route.ts)

- [`backend/src/api/store/reviews/route.ts`](../backend/src/api/store/reviews/route.ts)

- [`backend/src/api/store/reviews/[id]/vote/route.ts`](../backend/src/api/store/reviews/%5Bid%5D/vote/route.ts)

- [`backend/src/api/store/reviews/summary/route.ts`](../backend/src/api/store/reviews/summary/route.ts)

- [`backend/src/api/store/wishlist/route.ts`](../backend/src/api/store/wishlist/route.ts)

- [`backend/src/api/store/wishlist/[productId]/route.ts`](../backend/src/api/store/wishlist/%5BproductId%5D/route.ts)

## Medusa services

**`backend/src/utils/`**

| Файл | Ориентир |
| --- | --- |
| [`activate-registration.ts`](../backend/src/utils/activate-registration.ts) | registrationProfile, activateRegistration |
| [`admin-decimal-vite.ts`](../backend/src/utils/admin-decimal-vite.ts) | decimalRules, transformDecimalDashboard, decimalAdminConfig |
| [`banner-http.ts`](../backend/src/utils/banner-http.ts) | bannerAdmin, bannerFailure |
| [`banner-media.ts`](../backend/src/utils/banner-media.ts) | bannerUploadLimit, mediaRoot, decodeBannerImage, uploadBannerImage … |
| [`captcha.ts`](../backend/src/utils/captcha.ts) | QA_CAPTCHA_BYPASS_FIELD, requestHost, captchaBypassAccepted, verifyCaptcha |
| [`catalog-http.ts`](../backend/src/utils/catalog-http.ts) | CatalogRequest, catalogMiddlewares |
| [`catalog-popularity.ts`](../backend/src/utils/catalog-popularity.ts) | popularityQuery, catalogPopularity |
| [`catalog-search.ts`](../backend/src/utils/catalog-search.ts) | catalogSearchFields, normalizeCatalogSearch, searchCatalogProducts |
| [`catalog-translations.ts`](../backend/src/utils/catalog-translations.ts) | localizeCatalogFacets |
| [`catalog.ts`](../backend/src/utils/catalog.ts) | catalogSorts, CatalogInput, CatalogInputError, normalizeOption … |
| [`category-localization.ts`](../backend/src/utils/category-localization.ts) | syncCategoryLocalization, prepareCategoryLocalizations |
| [`category-names.ts`](../backend/src/utils/category-names.ts) | categoryNames |
| [`customer-cart.ts`](../backend/src/utils/customer-cart.ts) | customerCartSchema, CustomerCartError, cartAccount, cartFailure … |
| [`decimal-attributes-schema.ts`](../backend/src/utils/decimal-attributes-schema.ts) | decimalAttributesSchema |
| [`deleted-customer-registration.ts`](../backend/src/utils/deleted-customer-registration.ts) | releaseDeletedCustomerIdentity |
| [`email-layout.ts`](../backend/src/utils/email-layout.ts) | escapeHtml, emailLayout |
| [`google-translate.ts`](../backend/src/utils/google-translate.ts) | translationConfigured, serbianLatin, googleTranslate |
| [`guest-cart-email.ts`](../backend/src/utils/guest-cart-email.ts) | clearGuestCartEmail, restoreGuestCartEmail |
| [`homepage-banners.ts`](../backend/src/utils/homepage-banners.ts) | BannerError, bannerSchema, setupBanners, bannerState … |
| [`import-scope.ts`](../backend/src/utils/import-scope.ts) | missingSourceInventory |
| [`login-rate-limit.ts`](../backend/src/utils/login-rate-limit.ts) | LOGIN_EMAIL_FAIL_LIMIT, LOGIN_IP_FAIL_LIMIT, loginRateSchema, clientIp … |
| [`option-auto-translate.ts`](../backend/src/utils/option-auto-translate.ts) | translateOptionTexts, fillProductOptionTranslations |
| [`order-email.ts`](../backend/src/utils/order-email.ts) | ReceiptOrder, orderMessage, sendOrderEmail |
| [`password-reset.ts`](../backend/src/utils/password-reset.ts) | passwordResetSchema, validateNewPassword, resetTarget, issuePasswordReset … |
| [`product-urls.ts`](../backend/src/utils/product-urls.ts) | productUrlSchema, ProductUrlError, englishProductText, syncProductUrl |
| [`registration-code.ts`](../backend/src/utils/registration-code.ts) | registrationSchema, registrationEmail, codeHash, issueCode … |
| [`registration-email.ts`](../backend/src/utils/registration-email.ts) | mailConfig, welcomeMessage, sendRegistrationEmail, sendRegistrationCode … |
| [`review-http.ts`](../backend/src/utils/review-http.ts) | reviewDb, hashIdentity, customerId, moderator … |
| [`review-schema.ts`](../backend/src/utils/review-schema.ts) | reviewSchema |
| [`review-validation.ts`](../backend/src/utils/review-validation.ts) | ReviewError, reviewText, reviewInput, voteInput … |
| [`rozetka-admin.ts`](../backend/src/utils/rozetka-admin.ts) | importRequestSchema, validateImport, importedProducts, findImported … |
| [`rozetka-preview.ts`](../backend/src/utils/rozetka-preview.ts) | ROZETKA_SOURCE, sourceSchema, sourceLabel, ImportError … |
| [`rozetka-product-text.ts`](../backend/src/utils/rozetka-product-text.ts) | legacyRozetkaHandle, productSlug, rozetkaProductText, rozetkaProductHandle |
| [`rozetka.ts`](../backend/src/utils/rozetka.ts) | FeedOffer, numeric, offerSize, offerStock … |
| [`staff-access-policy.ts`](../backend/src/utils/staff-access-policy.ts) | grantUserPrefix, isAppointed, appointedAccess, restrictedSettings |
| [`staff-activity.ts`](../backend/src/utils/staff-activity.ts) | recordStaffActivity, recordAdminLogin, recordCredentialAction, checkAdminGrant … |
| [`staff-links.ts`](../backend/src/utils/staff-links.ts) | staffLinkSchema, requireActiveAdmin, searchStaff, readStaffLink … |
| [`staff-pages.ts`](../backend/src/utils/staff-pages.ts) | sectionName, visitPath, visitedPage |
| [`staff-sign-in.ts`](../backend/src/utils/staff-sign-in.ts) | staffSignInPath, beginStaffSignIn, consumeStaffSignIn |
| [`wishlist-http.ts`](../backend/src/utils/wishlist-http.ts) | WishlistError, wishlistOwner, favoriteProductId, availableFavoriteProduct … |
| [`wishlist.ts`](../backend/src/utils/wishlist.ts) | wishlistSchema, validFavoriteProduct, favoriteIds, saveFavorite … |

**`backend/src/utils/chat/`**

| Файл | Ориентир |
| --- | --- |
| [`conversations.ts`](../backend/src/utils/chat/conversations.ts) | ChatIdentity, guest, owned, deleteOwn … |
| [`delivery.ts`](../backend/src/utils/chat/delivery.ts) | deliverOne, drainChat, kickChat, telegramUpdate |
| [`http-errors.ts`](../backend/src/utils/chat/http-errors.ts) | chatBodyErrorHandler |
| [`http.ts`](../backend/src/utils/chat/http.ts) | chatDb, identity, admin, limit … |
| [`images.ts`](../backend/src/utils/chat/images.ts) | IMAGE_MAX_BYTES, ChatImage, prepareImage, readImage … |
| [`providers.ts`](../backend/src/utils/chat/providers.ts) | Transport, telegram, translate, connection … |
| [`public-backend-origin.ts`](../backend/src/utils/chat/public-backend-origin.ts) | publicBackendOrigin |
| [`schema.ts`](../backend/src/utils/chat/schema.ts) | chatSchema, setupChat |
| [`security.ts`](../backend/src/utils/chat/security.ts) | ChatError, hashGuest, newGuestToken, validGuest … |
| [`settings.ts`](../backend/src/utils/chat/settings.ts) | settings, audit, secret, setSecret … |

- [`backend/src/utils/chat/__tests__/public-backend-origin.unit.spec.ts`](../backend/src/utils/chat/__tests__/public-backend-origin.unit.spec.ts)

**`backend/src/utils/order-telegram/`**

| Файл | Ориентир |
| --- | --- |
| [`card.ts`](../backend/src/utils/order-telegram/card.ts) | loadCard |
| [`config.ts`](../backend/src/utils/order-telegram/config.ts) | settingsTable, queueTable, orderTelegramSchema, privateForum … |
| [`delivery.ts`](../backend/src/utils/order-telegram/delivery.ts) | deliverOrder |

**`backend/src/utils/product-feed/`**

| Файл | Ориентир |
| --- | --- |
| [`catalog.ts`](../backend/src/utils/product-feed/catalog.ts) | FeedError, Meta, Variant, Category … |
| [`probes.ts`](../backend/src/utils/product-feed/probes.ts) | Probe, Evidence, photoUrl, parseCard … |
| [`schema.ts`](../backend/src/utils/product-feed/schema.ts) | feedSchema |
| [`service.ts`](../backend/src/utils/product-feed/service.ts) | command, Command, invalidate, dashboard … |
| [`xml.ts`](../backend/src/utils/product-feed/xml.ts) | cents, generate |

## Maintenance scripts

**`backend/src/scripts/`**

| Файл | Ориентир |
| --- | --- |
| [`README.md`](../backend/src/scripts/README.md) | TAMIR Maintenance Scripts |
| [`add-balkan-regions.ts`](../backend/src/scripts/add-balkan-regions.ts) | addBalkanRegions |
| [`add-rsd-prices-to-variants.ts`](../backend/src/scripts/add-rsd-prices-to-variants.ts) | addRsdPricesToVariants |
| [`add-store-locales.ts`](../backend/src/scripts/add-store-locales.ts) | addStoreLocales |
| [`check-email.ts`](../backend/src/scripts/check-email.ts) | checkEmail |
| [`fix-rozetka-sku.ts`](../backend/src/scripts/fix-rozetka-sku.ts) | fixRozetkaSku |
| [`import-rozetka-xml.ts`](../backend/src/scripts/import-rozetka-xml.ts) | importRozetkaXml |
| [`normalize-rozetka-products.ts`](../backend/src/scripts/normalize-rozetka-products.ts) | normalizeRozetkaProducts |
| [`normalize-shipping-names.ts`](../backend/src/scripts/normalize-shipping-names.ts) | normalizeShippingNames |
| [`prepare-english-store.ts`](../backend/src/scripts/prepare-english-store.ts) | prepareEnglishStore |
| [`seed-qa-reviews.ts`](../backend/src/scripts/seed-qa-reviews.ts) | seedQaReviews |
| [`seed.ts`](../backend/src/scripts/seed.ts) | seedDemoData |
| [`set-category-seo.ts`](../backend/src/scripts/set-category-seo.ts) | setCategorySeo |
| [`set-product-seo.ts`](../backend/src/scripts/set-product-seo.ts) | setProductSeo |
| [`setup-decimal-attributes.ts`](../backend/src/scripts/setup-decimal-attributes.ts) | setupDecimalAttributes |
| [`setup-reviews.ts`](../backend/src/scripts/setup-reviews.ts) | setupReviews |
| [`staging-mail-check.ts`](../backend/src/scripts/staging-mail-check.ts) | stagingMailCheck |

- [`backend/src/scripts/data/seo-categories-2026-11.json`](../backend/src/scripts/data/seo-categories-2026-11.json)
- [`backend/src/scripts/data/seo-twins-2026-11.json`](../backend/src/scripts/data/seo-twins-2026-11.json)

## Backend extensions

**`backend/src/jobs/`**

| Файл | Ориентир |
| --- | --- |
| [`README.md`](../backend/src/jobs/README.md) | Scheduled Jobs |
| [`order-telegram.ts`](../backend/src/jobs/order-telegram.ts) | sendOrderNotifications, config |
| [`product-feed.ts`](../backend/src/jobs/product-feed.ts) | refreshFeed, config |
| [`tamir-chat.ts`](../backend/src/jobs/tamir-chat.ts) | chatWorker, config |

- [`backend/src/links/README.md`](../backend/src/links/README.md)

- [`backend/src/modules/README.md`](../backend/src/modules/README.md)

**`backend/src/shared/`**

| Файл | Ориентир |
| --- | --- |
| [`banner-carousel.css`](../backend/src/shared/banner-carousel.css) | Стили |
| [`banner-carousel.tsx`](../backend/src/shared/banner-carousel.tsx) | swipeDirection, BannerCarousel |
| [`banner-model.ts`](../backend/src/shared/banner-model.ts) | BannerLocale, BannerText, Banner, Carousel … |
| [`chat-config.ts`](../backend/src/shared/chat-config.ts) | localized, templateNames, chatConfigSchema, ChatConfig … |
| [`option-translations.ts`](../backend/src/shared/option-translations.ts) | optionLocales, Translation, Option, TranslationRow … |
| [`product-feed.ts`](../backend/src/shared/product-feed.ts) | Settings, Entry, Report, FeedDashboard |
| [`rozetka-import.ts`](../backend/src/shared/rozetka-import.ts) | DEFAULT_XML_URL, MAX_XML_BYTES, ImportSource, SourceVariant … |

**`backend/src/subscribers/`**

| Файл | Ориентир |
| --- | --- |
| [`README.md`](../backend/src/subscribers/README.md) | TAMIR Events |
| [`category-localized-url.ts`](../backend/src/subscribers/category-localized-url.ts) | categoryLocalizedUrl, config |
| [`customer-welcome.ts`](../backend/src/subscribers/customer-welcome.ts) | customerWelcome, config |
| [`order-confirmation.ts`](../backend/src/subscribers/order-confirmation.ts) | orderConfirmation, config |
| [`order-telegram.ts`](../backend/src/subscribers/order-telegram.ts) | orderTelegram, config |
| [`product-feed.ts`](../backend/src/subscribers/product-feed.ts) | markDirty, config |
| [`product-localized-url.ts`](../backend/src/subscribers/product-localized-url.ts) | productLocalizedUrl, config |

- [`backend/src/workflows/README.md`](../backend/src/workflows/README.md)

- [`backend/src/workflows/hooks/guest-cart-email.ts`](../backend/src/workflows/hooks/guest-cart-email.ts)

## Backend tests

**`backend/tests/`**

| Файл | Ориентир |
| --- | --- |
| [`admin-decimals.test.cjs`](../backend/tests/admin-decimals.test.cjs) | Объявления test, it и describe — 5 |
| [`auth-secrets.test.cjs`](../backend/tests/auth-secrets.test.cjs) | Объявления test, it и describe — 4 |
| [`captcha-qa-bypass.test.cjs`](../backend/tests/captcha-qa-bypass.test.cjs) | Объявления test, it и describe — 6 |
| [`catalog-http.test.cjs`](../backend/tests/catalog-http.test.cjs) | Объявления test, it и describe — 4 |
| [`catalog-popularity.integration.cjs`](../backend/tests/catalog-popularity.integration.cjs) | Объявления test, it и describe — 2 |
| [`catalog.test.cjs`](../backend/tests/catalog.test.cjs) | Объявления test, it и describe — 7 |
| [`category-localization.integration.cjs`](../backend/tests/category-localization.integration.cjs) | Объявления test, it и describe — 3 |
| [`customer-cart.test.cjs`](../backend/tests/customer-cart.test.cjs) | Объявления test, it и describe — 7 |
| [`decimal-attributes.integration.cjs`](../backend/tests/decimal-attributes.integration.cjs) | Объявления test, it и describe — 1 |
| [`deleted-customer-registration.integration.cjs`](../backend/tests/deleted-customer-registration.integration.cjs) | Объявления test, it и describe — 7 |
| [`guard-env.test.cjs`](../backend/tests/guard-env.test.cjs) | Объявления test, it и describe — 9 |
| [`guest-cart-email.test.cjs`](../backend/tests/guest-cart-email.test.cjs) | Объявления test, it и describe — 3 |
| [`homepage-banners.integration.cjs`](../backend/tests/homepage-banners.integration.cjs) | Объявления test, it и describe — 3 |
| [`homepage-banners.test.cjs`](../backend/tests/homepage-banners.test.cjs) | Объявления test, it и describe — 7 |
| [`login-rate-limit.integration.cjs`](../backend/tests/login-rate-limit.integration.cjs) | Объявления test, it и describe — 11 |
| [`option-autotranslate.test.cjs`](../backend/tests/option-autotranslate.test.cjs) | Объявления test, it и describe — 5 |
| [`order-email.test.cjs`](../backend/tests/order-email.test.cjs) | Объявления test, it и describe — 6 |
| [`password-guard.test.cjs`](../backend/tests/password-guard.test.cjs) | Объявления test, it и describe — 25 |
| [`password-reset.integration.cjs`](../backend/tests/password-reset.integration.cjs) | Объявления test, it и describe — 9 |
| [`product-delivery.test.cjs`](../backend/tests/product-delivery.test.cjs) | Объявления test, it и describe — 5 |
| [`product-feed.integration.cjs`](../backend/tests/product-feed.integration.cjs) | Объявления test, it и describe — 1 |
| [`product-feed.test.cjs`](../backend/tests/product-feed.test.cjs) | Объявления test, it и describe — 6 |
| [`product-urls.integration.cjs`](../backend/tests/product-urls.integration.cjs) | Объявления test, it и describe — 4 |
| [`registration-code.integration.cjs`](../backend/tests/registration-code.integration.cjs) | Объявления test, it и describe — 8 |
| [`registration-email.test.cjs`](../backend/tests/registration-email.test.cjs) | Объявления test, it и describe — 4 |
| [`reviews.integration.cjs`](../backend/tests/reviews.integration.cjs) | Объявления test, it и describe — 9 |
| [`rozetka-admin.test.cjs`](../backend/tests/rozetka-admin.test.cjs) | Объявления test, it и describe — 22 |
| [`rozetka-native.ts`](../backend/tests/rozetka-native.ts) | testNativeImport |
| [`rozetka-sku.test.cjs`](../backend/tests/rozetka-sku.test.cjs) | Объявления test, it и describe — 12 |
| [`session-redis.test.cjs`](../backend/tests/session-redis.test.cjs) | Объявления test, it и describe — 1 |
| [`staging-contract.test.cjs`](../backend/tests/staging-contract.test.cjs) | Объявления test, it и describe — 13 |
| [`subscriber-tracker.test.cjs`](../backend/tests/subscriber-tracker.test.cjs) | Объявления test, it и describe — 5 |
| [`tamir-chat-http-errors.test.cjs`](../backend/tests/tamir-chat-http-errors.test.cjs) | Объявления test, it и describe — 5 |
| [`tamir-chat-images.test.cjs`](../backend/tests/tamir-chat-images.test.cjs) | Объявления test, it и describe — 2 |
| [`tamir-chat.integration.cjs`](../backend/tests/tamir-chat.integration.cjs) | Объявления test, it и describe — 17 |
| [`tamir-chat.test.cjs`](../backend/tests/tamir-chat.test.cjs) | Объявления test, it и describe — 8 |
| [`wishlist.integration.cjs`](../backend/tests/wishlist.integration.cjs) | Объявления test, it и describe — 2 |
| [`wishlist.test.cjs`](../backend/tests/wishlist.test.cjs) | Объявления test, it и describe — 5 |

## Integration tests

- [`backend/integration-tests/setup.js`](../backend/integration-tests/setup.js)

- [`backend/integration-tests/helpers/subscriber-tracker.js`](../backend/integration-tests/helpers/subscriber-tracker.js)

**`backend/integration-tests/http/`**

| Файл | Ориентир |
| --- | --- |
| [`README.md`](../backend/integration-tests/http/README.md) | HTTP Integration Tests |
| [`auth-negative.spec.ts`](../backend/integration-tests/http/auth-negative.spec.ts) | Объявления test, it и describe — 3 |
| [`catalog.spec.ts`](../backend/integration-tests/http/catalog.spec.ts) | Объявления test, it и describe — 7 |
| [`customer-cart.spec.ts`](../backend/integration-tests/http/customer-cart.spec.ts) | Объявления test, it и describe — 1 |
| [`customer-staff-link.spec.ts`](../backend/integration-tests/http/customer-staff-link.spec.ts) | Объявления test, it и describe — 1 |
| [`guest-cart-email.spec.ts`](../backend/integration-tests/http/guest-cart-email.spec.ts) | Объявления test, it и describe — 2 |
| [`health.spec.ts`](../backend/integration-tests/http/health.spec.ts) | Объявления test, it и describe — 2 |
| [`homepage-banners.spec.ts`](../backend/integration-tests/http/homepage-banners.spec.ts) | Объявления test, it и describe — 1 |
| [`order-email.spec.ts`](../backend/integration-tests/http/order-email.spec.ts) | Объявления test, it и describe — 1 |
| [`order-telegram.spec.ts`](../backend/integration-tests/http/order-telegram.spec.ts) | Объявления test, it и describe — 5 |
| [`product-delivery.spec.ts`](../backend/integration-tests/http/product-delivery.spec.ts) | Объявления test, it и describe — 1 |
| [`product-feed.spec.ts`](../backend/integration-tests/http/product-feed.spec.ts) | Объявления test, it и describe — 1 |
| [`tamir-chat.spec.ts`](../backend/integration-tests/http/tamir-chat.spec.ts) | Объявления test, it и describe — 1 |
| [`wishlist.spec.ts`](../backend/integration-tests/http/wishlist.spec.ts) | Объявления test, it и describe — 1 |

## Backend configuration

**`backend/`**

| Файл | Ориентир |
| --- | --- |
| [`.env.example`](../backend/.env.example) | Шаблон переменных |
| [`.gitignore`](../backend/.gitignore) | Файл проекта |
| [`.npmrc`](../backend/.npmrc) | Файл проекта |
| [`README.md`](../backend/README.md) | TAMIR backend |
| [`instrumentation.ts`](../backend/instrumentation.ts) | Внутренний код или реэкспорт |
| [`jest.config.js`](../backend/jest.config.js) | Внутренний код или реэкспорт |
| [`medusa-config.ts`](../backend/medusa-config.ts) | Внутренний код или реэкспорт |
| [`package-lock.json`](../backend/package-lock.json) | Данные или конфигурация |
| [`package.json`](../backend/package.json) | Данные или конфигурация |
| [`tsconfig.json`](../backend/tsconfig.json) | Данные или конфигурация |

**`backend/scripts/`**

| Файл | Ориентир |
| --- | --- |
| [`configure-session-redis.mjs`](../backend/scripts/configure-session-redis.mjs) | observeSessionRedis, configureSessionRedis |
| [`postbuild-server.mjs`](../backend/scripts/postbuild-server.mjs) | Внутренний код или реэкспорт |
| [`start-server.mjs`](../backend/scripts/start-server.mjs) | Внутренний код или реэкспорт |

**`backend/test-support/`**

| Файл | Ориентир |
| --- | --- |
| [`guard-env.cjs`](../backend/test-support/guard-env.cjs) | Внутренний код или реэкспорт |
| [`guard-env.mjs`](../backend/test-support/guard-env.mjs) | assertNonProduction, assertEnvironmentSafe, collectDatabaseUrls, TEST_DB_NAME |
| [`product-feed.cjs`](../backend/test-support/product-feed.cjs) | Внутренний код или реэкспорт |
| [`run-tests.mjs`](../backend/test-support/run-tests.mjs) | Внутренний код или реэкспорт |

## Deployment scripts

**`scripts/`**

| Файл | Ориентир |
| --- | --- |
| [`activate-release.sh`](../scripts/activate-release.sh) | Сценарий оболочки |
| [`activate-staging-release.sh`](../scripts/activate-staging-release.sh) | Сценарий оболочки |
| [`check-chat-origin.mjs`](../scripts/check-chat-origin.mjs) | checkChatOrigin |
| [`check-review-config.cjs`](../scripts/check-review-config.cjs) | Внутренний код или реэкспорт |
| [`deploy-staging.sh`](../scripts/deploy-staging.sh) | Сценарий оболочки |
| [`deploy-vps.sh`](../scripts/deploy-vps.sh) | Сценарий оболочки |
| [`seo-headers-check.sh`](../scripts/seo-headers-check.sh) | Сценарий оболочки |
| [`staging-bootstrap.sh`](../scripts/staging-bootstrap.sh) | Сценарий оболочки |
| [`staging-db-refresh.sh`](../scripts/staging-db-refresh.sh) | Сценарий оболочки |
| [`staging-smoke.sh`](../scripts/staging-smoke.sh) | Сценарий оболочки |
| [`staging-tunnel.sh`](../scripts/staging-tunnel.sh) | Сценарий оболочки |
| [`sync-banner-renderer.mjs`](../scripts/sync-banner-renderer.mjs) | Внутренний код или реэкспорт |

- [`scripts/lib/staging-release.sh`](../scripts/lib/staging-release.sh)

- [`scripts/sql/staging-anonymize.sql`](../scripts/sql/staging-anonymize.sql)

## Release checks

**`test-support/`**

| Файл | Ориентир |
| --- | --- |
| [`production-chat.test.mjs`](../test-support/production-chat.test.mjs) | Объявления test, it и describe — 7 |
| [`verify-deploy-dispatch.mjs`](../test-support/verify-deploy-dispatch.mjs) | Внутренний код или реэкспорт |
| [`verify-deploy-pin.mjs`](../test-support/verify-deploy-pin.mjs) | Внутренний код или реэкспорт |
| [`verify-deploy-staging.mjs`](../test-support/verify-deploy-staging.mjs) | Внутренний код или реэкспорт |
| [`verify-perimeter-bind.mjs`](../test-support/verify-perimeter-bind.mjs) | Внутренний код или реэкспорт |

## GitHub Actions

**`.github/workflows/`**

| Файл | Ориентир |
| --- | --- |
| [`deploy-staging.yml`](../.github/workflows/deploy-staging.yml) | Конфигурация YAML |
| [`deploy.yml`](../.github/workflows/deploy.yml) | Конфигурация YAML |
| [`verify.yml`](../.github/workflows/verify.yml) | Конфигурация YAML |

## Documentation

**`docs/`**

| Файл | Ориентир |
| --- | --- |
| [`02_EXISTING_TESTS_AUDIT.md`](../docs/02_EXISTING_TESTS_AUDIT.md) | TAMIR.RS — Existing Test Suite Audit and Coverage Improvement Plan |
| [`ACCOUNT-RECOVERY.md`](../docs/ACCOUNT-RECOVERY.md) | Account Recovery and Guest Checkout |
| [`ADMIN-DECIMALS.md`](../docs/ADMIN-DECIMALS.md) | Decimal Values in Admin |
| [`BROWSER-LANGUAGE.md`](../docs/BROWSER-LANGUAGE.md) | Browser Language and Public Addresses |
| [`CART-PREVIEW.md`](../docs/CART-PREVIEW.md) | Cart Preview |
| [`CATALOG-API.md`](../docs/CATALOG-API.md) | Catalog API |
| [`CODE-AUDIT-2026-10-23.md`](../docs/CODE-AUDIT-2026-10-23.md) | Code and CI/CD Audit: October 23, 2026 |
| [`CUSTOMER-ADMIN-ACCESS.md`](../docs/CUSTOMER-ADMIN-ACCESS.md) | Доступ покупателя к Medusa Admin |
| [`CUSTOMER-CART.md`](../docs/CUSTOMER-CART.md) | Account Cart |
| [`DOCKER-EXIT-PLAN.md`](../docs/DOCKER-EXIT-PLAN.md) | Plan to Drop Docker in TAMIR |
| [`EMAIL.md`](../docs/EMAIL.md) | Emails: Confirmation, Recovery and Welcome |
| [`ENVIRONMENT.md`](../docs/ENVIRONMENT.md) | Environment |
| [`FIGMA-ALIGNMENT.md`](../docs/FIGMA-ALIGNMENT.md) | Storefront and Figma Alignment |
| [`FRONTEND-REDESIGN.md`](../docs/FRONTEND-REDESIGN.md) | TAMIR Storefront Redesign — Historical Release Notes |
| [`GOOGLE-SEARCH-CONSOLE.md`](../docs/GOOGLE-SEARCH-CONSOLE.md) | Sitemap, Robots and Google Search Console |
| [`HOMEPAGE-BANNERS.md`](../docs/HOMEPAGE-BANNERS.md) | Banner Carousel |
| [`IMPORT-MODES.md`](../docs/IMPORT-MODES.md) | CLI XML Import and Sync Modes |
| [`LEGAL-AND-COOKIES.md`](../docs/LEGAL-AND-COOKIES.md) | TAMIR: Terms, Privacy Policy and Cookies |
| [`LOCALIZATION.md`](../docs/LOCALIZATION.md) | Translations for Products, Categories and Options |
| [`PRODUCT-DELIVERY.md`](../docs/PRODUCT-DELIVERY.md) | Delivery Cost on the Product Page |
| [`PRODUCT-FEEDS.md`](../docs/PRODUCT-FEEDS.md) | Товарный фид TAMIR Serbia |
| [`PRODUCT-SEO.md`](../docs/PRODUCT-SEO.md) | Product Addresses and Structured Data |
| [`README.md`](../docs/README.md) | TAMIR Documentation |
| [`REGISTRATION.md`](../docs/REGISTRATION.md) | Registration with Email Confirmation |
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

**`docs/seo/`**

| Файл | Ориентир |
| --- | --- |
| [`README.md`](../docs/seo/README.md) | SEO TAMIR в Codex |
| [`SEO_AUDIT.md`](../docs/seo/SEO_AUDIT.md) | Аудит tamir.rs • 24 декабря 2026 |
| [`SEO_IMPLEMENTATION_PLAN.md`](../docs/seo/SEO_IMPLEMENTATION_PLAN.md) | План внедрения |
| [`SEO_KEYWORDS.csv`](../docs/seo/SEO_KEYWORDS.csv) | Таблица данных |
| [`SEO_METADATA.csv`](../docs/seo/SEO_METADATA.csv) | Таблица данных |
| [`SOURCES.md`](../docs/seo/SOURCES.md) | Источники навыков TAMIR |

**`docs/seo/licenses/`**

| Файл | Ориентир |
| --- | --- |
| [`Luzikov.txt`](../docs/seo/licenses/Luzikov.txt) | Файл проекта |
| [`Notysoty.txt`](../docs/seo/licenses/Notysoty.txt) | Файл проекта |
| [`kostja94.txt`](../docs/seo/licenses/kostja94.txt) | Файл проекта |
| [`tamedbeast.txt`](../docs/seo/licenses/tamedbeast.txt) | Файл проекта |

## OpenSpec archive

- [`openspec/changes/archive/.gitkeep`](../openspec/changes/archive/.gitkeep)

**`openspec/changes/archive/2026-10-27-document-current-behavior/`**

| Файл | Ориентир |
| --- | --- |
| [`.openspec.yaml`](../openspec/changes/archive/2026-10-27-document-current-behavior/.openspec.yaml) | Файл проекта |
| [`design.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/design.md) | Design |
| [`proposal.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/proposal.md) | Proposal |
| [`tasks.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/tasks.md) | Tasks |

- [`openspec/changes/archive/2026-10-27-document-current-behavior/specs/administration/spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/administration/spec.md)

- [`openspec/changes/archive/2026-10-27-document-current-behavior/specs/cart-checkout/spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/cart-checkout/spec.md)

- [`openspec/changes/archive/2026-10-27-document-current-behavior/specs/customer-auth/spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/customer-auth/spec.md)

- [`openspec/changes/archive/2026-10-27-document-current-behavior/specs/customer-orders/spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/customer-orders/spec.md)

- [`openspec/changes/archive/2026-10-27-document-current-behavior/specs/localization/spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/localization/spec.md)

- [`openspec/changes/archive/2026-10-27-document-current-behavior/specs/platform-architecture/spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/platform-architecture/spec.md)

- [`openspec/changes/archive/2026-10-27-document-current-behavior/specs/product-catalog/spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/product-catalog/spec.md)

- [`openspec/changes/archive/2026-10-27-document-current-behavior/specs/product-reviews/spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/product-reviews/spec.md)

- [`openspec/changes/archive/2026-10-27-document-current-behavior/specs/rozetka-import/spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/rozetka-import/spec.md)

- [`openspec/changes/archive/2026-10-27-document-current-behavior/specs/security-access-control/spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/security-access-control/spec.md)

- [`openspec/changes/archive/2026-10-27-document-current-behavior/specs/seo-routing/spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/seo-routing/spec.md)

- [`openspec/changes/archive/2026-10-27-document-current-behavior/specs/testing-ci-cd/spec.md`](../openspec/changes/archive/2026-10-27-document-current-behavior/specs/testing-ci-cd/spec.md)

**`openspec/changes/archive/2026-10-27-modernize-existing-tests/`**

| Файл | Ориентир |
| --- | --- |
| [`design.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/design.md) | Design: modernize-existing-tests |
| [`proposal.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/proposal.md) | Proposal: modernize-existing-tests |
| [`tasks.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/tasks.md) | Tasks: modernize-existing-tests |

- [`openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/ci-test-discovery/spec.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/ci-test-discovery/spec.md)

- [`openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/http-integration-tests/spec.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/http-integration-tests/spec.md)

- [`openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/isolated-test-environment/spec.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/isolated-test-environment/spec.md)

- [`openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/localization-coverage/spec.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/localization-coverage/spec.md)

- [`openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/test-classification-baseline/spec.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/test-classification-baseline/spec.md)

- [`openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/test-suite-preservation/spec.md`](../openspec/changes/archive/2026-10-27-modernize-existing-tests/specs/testing/test-suite-preservation/spec.md)

**`openspec/changes/archive/2026-11-16-header-auth-ux-login-modal/`**

| Файл | Ориентир |
| --- | --- |
| [`design.md`](../openspec/changes/archive/2026-11-16-header-auth-ux-login-modal/design.md) | Design: Header Auth UX and Login Modal (TB-13) |
| [`proposal.md`](../openspec/changes/archive/2026-11-16-header-auth-ux-login-modal/proposal.md) | Proposal: Header Auth UX and Login Modal (TB-13) |
| [`tasks.md`](../openspec/changes/archive/2026-11-16-header-auth-ux-login-modal/tasks.md) | Tasks: Header Auth UX and Login Modal (TB-13) |

- [`openspec/changes/archive/2026-11-16-header-auth-ux-login-modal/specs/customer-auth/spec.md`](../openspec/changes/archive/2026-11-16-header-auth-ux-login-modal/specs/customer-auth/spec.md)

**`openspec/changes/archive/2026-11-16-mini-cart-hover-preview/`**

| Файл | Ориентир |
| --- | --- |
| [`.openspec.yaml`](../openspec/changes/archive/2026-11-16-mini-cart-hover-preview/.openspec.yaml) | Файл проекта |
| [`design.md`](../openspec/changes/archive/2026-11-16-mini-cart-hover-preview/design.md) | Design |
| [`proposal.md`](../openspec/changes/archive/2026-11-16-mini-cart-hover-preview/proposal.md) | Proposal |
| [`tasks.md`](../openspec/changes/archive/2026-11-16-mini-cart-hover-preview/tasks.md) | Tasks |

- [`openspec/changes/archive/2026-11-16-mini-cart-hover-preview/specs/cart-checkout/spec.md`](../openspec/changes/archive/2026-11-16-mini-cart-hover-preview/specs/cart-checkout/spec.md)

**`openspec/changes/archive/2026-11-16-tamir-chat-documentation-update/`**

| Файл | Ориентир |
| --- | --- |
| [`.openspec.yaml`](../openspec/changes/archive/2026-11-16-tamir-chat-documentation-update/.openspec.yaml) | Файл проекта |
| [`design.md`](../openspec/changes/archive/2026-11-16-tamir-chat-documentation-update/design.md) | Design |
| [`proposal.md`](../openspec/changes/archive/2026-11-16-tamir-chat-documentation-update/proposal.md) | Proposal |
| [`tasks.md`](../openspec/changes/archive/2026-11-16-tamir-chat-documentation-update/tasks.md) | Tasks |

- [`openspec/changes/archive/2026-11-16-tamir-chat-documentation-update/specs/tamir-chat/spec.md`](../openspec/changes/archive/2026-11-16-tamir-chat-documentation-update/specs/tamir-chat/spec.md)

**`openspec/changes/archive/2026-11-16-tamir-chat-production-audit/`**

| Файл | Ориентир |
| --- | --- |
| [`.openspec.yaml`](../openspec/changes/archive/2026-11-16-tamir-chat-production-audit/.openspec.yaml) | Файл проекта |
| [`design.md`](../openspec/changes/archive/2026-11-16-tamir-chat-production-audit/design.md) | Design |
| [`proposal.md`](../openspec/changes/archive/2026-11-16-tamir-chat-production-audit/proposal.md) | Proposal |
| [`tasks.md`](../openspec/changes/archive/2026-11-16-tamir-chat-production-audit/tasks.md) | Tasks: TAMIR Chat — Production Audit |

- [`openspec/changes/archive/2026-11-16-tamir-chat-production-audit/specs/tamir-chat/spec.md`](../openspec/changes/archive/2026-11-16-tamir-chat-production-audit/specs/tamir-chat/spec.md)

**`openspec/changes/archive/2026-11-16-wishlist-favorites-system/`**

| Файл | Ориентир |
| --- | --- |
| [`.openspec.yaml`](../openspec/changes/archive/2026-11-16-wishlist-favorites-system/.openspec.yaml) | Файл проекта |
| [`design.md`](../openspec/changes/archive/2026-11-16-wishlist-favorites-system/design.md) | Design |
| [`proposal.md`](../openspec/changes/archive/2026-11-16-wishlist-favorites-system/proposal.md) | Proposal |
| [`tasks.md`](../openspec/changes/archive/2026-11-16-wishlist-favorites-system/tasks.md) | Tasks |

- [`openspec/changes/archive/2026-11-16-wishlist-favorites-system/specs/wishlist/spec.md`](../openspec/changes/archive/2026-11-16-wishlist-favorites-system/specs/wishlist/spec.md)

**`openspec/changes/archive/2026-11-17-staging-environment-pipeline/`**

| Файл | Ориентир |
| --- | --- |
| [`design.md`](../openspec/changes/archive/2026-11-17-staging-environment-pipeline/design.md) | Design |
| [`proposal.md`](../openspec/changes/archive/2026-11-17-staging-environment-pipeline/proposal.md) | Proposal |
| [`report.md`](../openspec/changes/archive/2026-11-17-staging-environment-pipeline/report.md) | Report: staging-environment-pipeline |
| [`tasks.md`](../openspec/changes/archive/2026-11-17-staging-environment-pipeline/tasks.md) | Tasks: staging-environment-pipeline |

- [`openspec/changes/archive/2026-11-17-staging-environment-pipeline/specs/staging-environment/spec.md`](../openspec/changes/archive/2026-11-17-staging-environment-pipeline/specs/staging-environment/spec.md)

- [`openspec/changes/archive/2026-11-17-staging-environment-pipeline/specs/testing-ci-cd/spec.md`](../openspec/changes/archive/2026-11-17-staging-environment-pipeline/specs/testing-ci-cd/spec.md)

**`openspec/changes/archive/2026-11-18-fix-rozetka-feed-default-url/`**

| Файл | Ориентир |
| --- | --- |
| [`design.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-feed-default-url/design.md) | Design |
| [`proposal.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-feed-default-url/proposal.md) | Fix the default Rozetka feed URL to the working feed |
| [`tasks.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-feed-default-url/tasks.md) | Tasks: fix-rozetka-feed-default-url |

- [`openspec/changes/archive/2026-11-18-fix-rozetka-feed-default-url/specs/rozetka-import/spec.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-feed-default-url/specs/rozetka-import/spec.md)

**`openspec/changes/archive/2026-11-18-fix-rozetka-sku-from-url/`**

| Файл | Ориентир |
| --- | --- |
| [`design.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-sku-from-url/design.md) | Design |
| [`proposal.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-sku-from-url/proposal.md) | Fix Rozetka SKU to follow the article from the feed URL |
| [`tasks.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-sku-from-url/tasks.md) | Tasks |

- [`openspec/changes/archive/2026-11-18-fix-rozetka-sku-from-url/specs/rozetka-import/spec.md`](../openspec/changes/archive/2026-11-18-fix-rozetka-sku-from-url/specs/rozetka-import/spec.md)

## OpenSpec specifications

- [`openspec/config.yaml`](../openspec/config.yaml)

- [`openspec/specs/.gitkeep`](../openspec/specs/.gitkeep)

- [`openspec/specs/administration/spec.md`](../openspec/specs/administration/spec.md)

- [`openspec/specs/cart-checkout/spec.md`](../openspec/specs/cart-checkout/spec.md)

- [`openspec/specs/customer-auth/spec.md`](../openspec/specs/customer-auth/spec.md)

- [`openspec/specs/customer-orders/spec.md`](../openspec/specs/customer-orders/spec.md)

- [`openspec/specs/localization/spec.md`](../openspec/specs/localization/spec.md)

- [`openspec/specs/order-confirmation-email/spec.md`](../openspec/specs/order-confirmation-email/spec.md)

- [`openspec/specs/platform-architecture/spec.md`](../openspec/specs/platform-architecture/spec.md)

- [`openspec/specs/product-catalog/spec.md`](../openspec/specs/product-catalog/spec.md)

- [`openspec/specs/product-reviews/spec.md`](../openspec/specs/product-reviews/spec.md)

- [`openspec/specs/rozetka-import/spec.md`](../openspec/specs/rozetka-import/spec.md)

- [`openspec/specs/security-access-control/spec.md`](../openspec/specs/security-access-control/spec.md)

- [`openspec/specs/seo-routing/spec.md`](../openspec/specs/seo-routing/spec.md)

- [`openspec/specs/staging-environment/spec.md`](../openspec/specs/staging-environment/spec.md)

- [`openspec/specs/tamir-chat/spec.md`](../openspec/specs/tamir-chat/spec.md)

- [`openspec/specs/testing-ci-cd/spec.md`](../openspec/specs/testing-ci-cd/spec.md)

- [`openspec/specs/testing/ci-test-discovery/spec.md`](../openspec/specs/testing/ci-test-discovery/spec.md)

- [`openspec/specs/testing/http-integration-tests/spec.md`](../openspec/specs/testing/http-integration-tests/spec.md)

- [`openspec/specs/testing/isolated-test-environment/spec.md`](../openspec/specs/testing/isolated-test-environment/spec.md)

- [`openspec/specs/testing/localization-coverage/spec.md`](../openspec/specs/testing/localization-coverage/spec.md)

- [`openspec/specs/testing/test-classification-baseline/spec.md`](../openspec/specs/testing/test-classification-baseline/spec.md)

- [`openspec/specs/testing/test-suite-preservation/spec.md`](../openspec/specs/testing/test-suite-preservation/spec.md)

- [`openspec/specs/wishlist/spec.md`](../openspec/specs/wishlist/spec.md)

## Agent skills

- [`.agents/skills/content-strategy/SKILL.md`](../.agents/skills/content-strategy/SKILL.md)

- [`.agents/skills/heading-structure/SKILL.md`](../.agents/skills/heading-structure/SKILL.md)

- [`.agents/skills/keyword-research/SKILL.md`](../.agents/skills/keyword-research/SKILL.md)

- [`.agents/skills/keyword-research/references/category-research.md`](../.agents/skills/keyword-research/references/category-research.md)

- [`.agents/skills/meta-description/SKILL.md`](../.agents/skills/meta-description/SKILL.md)

- [`.agents/skills/open-graph/SKILL.md`](../.agents/skills/open-graph/SKILL.md)

- [`.agents/skills/page-metadata/SKILL.md`](../.agents/skills/page-metadata/SKILL.md)

- [`.agents/skills/seo/SKILL.md`](../.agents/skills/seo/SKILL.md)

- [`.agents/skills/seo-metadata-generator/SKILL.md`](../.agents/skills/seo-metadata-generator/SKILL.md)

- [`.agents/skills/seo-page/LICENSE.txt`](../.agents/skills/seo-page/LICENSE.txt)
- [`.agents/skills/seo-page/SKILL.md`](../.agents/skills/seo-page/SKILL.md)

- [`.agents/skills/seo-page/references/quality-gates.md`](../.agents/skills/seo-page/references/quality-gates.md)

- [`.agents/skills/seo-strategy/SKILL.md`](../.agents/skills/seo-strategy/SKILL.md)

- [`.agents/skills/seo-strategy/templates/project-task-tracker.md`](../.agents/skills/seo-strategy/templates/project-task-tracker.md)

- [`.agents/skills/seo/agents/openai.yaml`](../.agents/skills/seo/agents/openai.yaml)

**`.agents/skills/seo/assets/`**

| Файл | Ориентир |
| --- | --- |
| [`agency-plan.md`](../.agents/skills/seo/assets/agency-plan.md) | Agency SEO Plan |
| [`ecommerce-plan.md`](../.agents/skills/seo/assets/ecommerce-plan.md) | Ecommerce SEO Plan |
| [`generic-plan.md`](../.agents/skills/seo/assets/generic-plan.md) | Generic SEO Plan |
| [`local-service-plan.md`](../.agents/skills/seo/assets/local-service-plan.md) | Local Business SEO Plan |
| [`publisher-plan.md`](../.agents/skills/seo/assets/publisher-plan.md) | Publisher SEO Plan |
| [`saas-plan.md`](../.agents/skills/seo/assets/saas-plan.md) | SaaS SEO Plan |

**`.agents/skills/seo/references/`**

| Файл | Ориентир |
| --- | --- |
| [`core-web-vitals.md`](../.agents/skills/seo/references/core-web-vitals.md) | Core Web Vitals |
| [`eeat.md`](../.agents/skills/seo/references/eeat.md) | E-E-A-T Review |
| [`geo-ai-search.md`](../.agents/skills/seo/references/geo-ai-search.md) | AI Search Readiness |
| [`local-seo.md`](../.agents/skills/seo/references/local-seo.md) | Local SEO |
| [`quality-gates.md`](../.agents/skills/seo/references/quality-gates.md) | Quality Gates |
| [`schema-types.md`](../.agents/skills/seo/references/schema-types.md) | Schema Types |
| [`source-code-seo.md`](../.agents/skills/seo/references/source-code-seo.md) | Source Code SEO Review |

- [`.agents/skills/tamir-seo/SKILL.md`](../.agents/skills/tamir-seo/SKILL.md)

- [`.agents/skills/title-tag/SKILL.md`](../.agents/skills/title-tag/SKILL.md)

- [`.agents/skills/twitter-cards/SKILL.md`](../.agents/skills/twitter-cards/SKILL.md)

## OpenCode

**`.opencode/commands/`**

| Файл | Ориентир |
| --- | --- |
| [`opsx-apply.md`](../.opencode/commands/opsx-apply.md) | Файл проекта |
| [`opsx-archive.md`](../.opencode/commands/opsx-archive.md) | Файл проекта |
| [`opsx-explore.md`](../.opencode/commands/opsx-explore.md) | Файл проекта |
| [`opsx-propose.md`](../.opencode/commands/opsx-propose.md) | Файл проекта |
| [`opsx-sync.md`](../.opencode/commands/opsx-sync.md) | Spec Delta |
| [`opsx-update.md`](../.opencode/commands/opsx-update.md) | Файл проекта |

- [`.opencode/skills/openspec-apply-change/SKILL.md`](../.opencode/skills/openspec-apply-change/SKILL.md)

- [`.opencode/skills/openspec-archive-change/SKILL.md`](../.opencode/skills/openspec-archive-change/SKILL.md)

- [`.opencode/skills/openspec-explore/SKILL.md`](../.opencode/skills/openspec-explore/SKILL.md)

- [`.opencode/skills/openspec-propose/SKILL.md`](../.opencode/skills/openspec-propose/SKILL.md)

- [`.opencode/skills/openspec-sync-specs/SKILL.md`](../.opencode/skills/openspec-sync-specs/SKILL.md)

- [`.opencode/skills/openspec-update-change/SKILL.md`](../.opencode/skills/openspec-update-change/SKILL.md)

## Repository root

**`./`**

| Файл | Ориентир |
| --- | --- |
| [`.dockerignore`](../.dockerignore) | Файл проекта |
| [`.env.example`](../.env.example) | Шаблон переменных |
| [`.gitattributes`](../.gitattributes) | Файл проекта |
| [`.gitignore`](../.gitignore) | Файл проекта |
| [`AGENTS.md`](../AGENTS.md) | TAMIR Balkan |
| [`DEPLOY.md`](../DEPLOY.md) | TAMIR Release on VPS |
| [`LICENSE`](../LICENSE) | Лицензия |
| [`README.md`](../README.md) | TAMIR Balkan |
| [`REPAIR-NOTES.md`](../REPAIR-NOTES.md) | TAMIR Change History |
| [`docker-compose.staging.yml`](../docker-compose.staging.yml) | Конфигурация YAML |
| [`docker-compose.yml`](../docker-compose.yml) | Конфигурация YAML |
| [`package-lock.json`](../package-lock.json) | Данные или конфигурация |
| [`package.json`](../package.json) | Данные или конфигурация |
| [`start.cmd`](../start.cmd) | Сценарий Windows |
| [`stop.cmd`](../stop.cmd) | Сценарий Windows |
