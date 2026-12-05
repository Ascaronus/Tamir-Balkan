// Only these route names can leave the browser. Never persist search, hashes or arbitrary path segments.
const sections: Record<string, string> = {
  orders: "Заказы", products: "Товары", customers: "Клиенты", "customer-groups": "Группы клиентов",
  inventory: "Складские остатки", reservations: "Резервы", campaigns: "Кампании", promotions: "Промоакции",
  "price-lists": "Прайс-листы", collections: "Коллекции", categories: "Категории", "draft-orders": "Черновики заказов",
  "tamir-chat": "Чат", reviews: "Отзывы", rozetka: "Rozetka", "homepage-banners": "Баннеры",
  settings: "Настройки", profile: "Мой профиль", locations: "Склады", store: "Магазин",
  regions: "Регионы", "sales-channels": "Каналы продаж", "tax-regions": "Налоговые регионы",
  "shipping-profiles": "Профили доставки", users: "Сотрудники", invites: "Приглашения",
  "stock-locations": "Склады", notifications: "Уведомления", currencies: "Валюты",
  "product-tags": "Метки товаров", "product-types": "Типы товаров", "product-categories": "Категории товаров",
  "inventory-items": "Складские позиции", "payment-collections": "Оплаты", returns: "Возвраты",
  "refund-reasons": "Причины возврата средств", "return-reasons": "Причины возврата", translations: "Переводы",
  "product-variants": "Варианты товаров", "order-edits": "Редактирование заказов", "order-changes": "Изменения заказов",
  "tax-rates": "Налоговые ставки", uploads: "Файлы", claims: "Претензии", exchanges: "Обмены", payments: "Платежи",
  "shipping-option-types": "Типы доставки", "fulfillment-sets": "Группы доставки", stores: "Магазины",
  locales: "Языки", views: "Представления", "api-keys": "Ключи API",
  fulfillments: "Отгрузки", "shipping-options": "Способы доставки", "price-preferences": "Настройки цен",
}
export function sectionName(key: string) {
  return Object.prototype.hasOwnProperty.call(sections, key) ? sections[key] : undefined
}

const details: Record<string, string> = {
  customers: "Карточка клиента", orders: "Карточка заказа", products: "Карточка товара",
  inventory: "Карточка складской позиции", promotions: "Карточка промоакции",
}
export function visitPath(path: string) {
  const [first, second] = path.replace(/^\/app(?=\/|$)/, "").split(/[?#]/, 1)[0].split("/").filter(Boolean)
  if (!first || first === "home") return "/home"
  if (!sectionName(first)) return undefined
  if (second && sectionName(second)) return "/" + first + "/" + second
  if (second && Object.prototype.hasOwnProperty.call(details, first) && /^(?:cus|order|prod|iitem|promo)_[A-Za-z0-9_-]{1,100}$/.test(second)) {
    return "/" + first + "/" + second
  }
  return "/" + first
}

export function visitedPage(path: string) {
  const [, area, item] = path.split("/")
  if (area === "home") return "Главная"
  if (item && sectionName(item)) return sectionName(item)!
  if (item && details[area]) return details[area] + " · " + item
  return sectionName(area) ?? "Админка"
}
