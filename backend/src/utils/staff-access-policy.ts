// Issued only by grantCustomerAdmin. Each appointment has its own immutable user ID.
export const grantUserPrefix = "user_tamirgrant_"
export const isAppointed = (id?: string) => Boolean(id?.startsWith(grantUserPrefix))

// Reviewed commerce APIs. New account-management or extension routes default to denied.
const commerce = new Set((
  "campaigns claims collections currencies customer-groups draft-orders exchanges feature-flags " +
  "fulfillment-providers fulfillment-sets fulfillments homepage-banners inventory-items locales " +
  "order-changes order-edits orders payment-collections payments price-lists price-preferences " +
  "product-categories product-tags product-types product-variants products promotions refund-reasons " +
  "regions reservations return-reasons returns reviews sales-channels shipping-option-types shipping-options " +
  "shipping-profiles stock-locations stores tax-providers tax-rates tax-regions translations uploads views"
).split(" "))

export function appointedAccess(method: string, path: string, id: string) {
  if (path === "/admin/staff-activity/visits") return method === "POST"
  const read = method === "GET" || method === "HEAD"
  if (path === "/admin/product-feeds") return read
  if (path === "/admin/users/me" || path === "/admin/users/" + id || path === "/admin/staff-activity") return read
  if (/^\/admin\/customers(?:\/[^/]+(?:\/addresses|\/customer-groups)?)?$/.test(path)) return read
  if (/^\/admin\/tamir-chat\/(?:access|overview|dialog|history|conversations|image|status|seen|reply|retry|delete)$/.test(path)) return true
  if (path === "/admin/rozetka" || /^\/admin\/rozetka\/(?:import|translate)$/.test(path)) return true
  if (path === "/admin/rozetka/settings") return read
  return commerce.has(path.split("/")[2])
}

export function restrictedSettings(path: string) {
  return /^\/settings\/(?:users|secret-api-keys|publishable-api-keys|workflows|roles)(?:\/|$)/i.test(path)
}
