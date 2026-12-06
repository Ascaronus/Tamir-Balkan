import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

export async function loadCard(container: MedusaContainer, id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: [order] } = await query.graph({
    entity: "order", filters: { id },
    fields: ["id", "display_id", "email", "currency_code", "total", "item_total", "discount_total", "shipping_total",
      "items.*", "items.detail.*", "items.tax_lines.*", "items.adjustments.*", "credit_lines.*",
      "shipping_methods.*", "shipping_methods.tax_lines.*", "shipping_methods.adjustments.*",
      "shipping_address.*", "billing_address.*", "payment_collections.payments.provider_id"],
  }, { cache: { enable: false } })
  if (!order || !order.items?.length) throw Error("ORDER_UNAVAILABLE")
  const address = order.shipping_address ?? order.billing_address
  const clean = (s?: string | null) => s?.trim()
  const name = [order.shipping_address, order.billing_address].map(a =>
    [a?.first_name, a?.last_name].map(clean).filter(Boolean).join(" ")).find(Boolean)
  const phone = clean(address?.phone) || clean(order.billing_address?.phone)
  const email = clean(order.email)
  const money = (value: unknown) => {
    if (value == null || !Number.isFinite(Number(value))) throw Error("ORDER_AMOUNT_UNAVAILABLE")
    return new Intl.NumberFormat("sr-Latn-RS", { style: "currency", currency: order.currency_code }).format(Number(value))
  }
  const providers = new Set(order.payment_collections?.flatMap(collection =>
    collection?.payments?.map(payment => payment?.provider_id).filter(Boolean) ?? []))
  const payment = [...providers].map(provider => provider?.startsWith("pp_system_") ? "При получении" : provider).join(", ")
  const lines = [
    `Заказ №${order.display_id}`, "",
    ...order.items.map(item => {
      if (!item) throw Error("ORDER_ITEM_UNAVAILABLE")
      const variant = clean(item.variant_title)
      return [item.title, variant && variant.toLowerCase() !== "default variant" ? variant : null]
        .filter(Boolean).join(" · ") + ` — ${Number(item.quantity)} × ${money(item.unit_price)} = ${money(item.total)}`
    }), "",
    "Товары с учётом скидок: " + money(order.item_total),
    ...(Number(order.discount_total) > 0 ? ["Скидка: " + money(order.discount_total)] : []),
    "Доставка: " + money(order.shipping_total), "Итого: " + money(order.total), "",
    "Способ доставки: " + (order.shipping_methods?.map(method => method?.name).filter(Boolean).join(", ") || "Не указан"),
    "Адрес: " + ([address?.address_1, address?.address_2, address?.postal_code, address?.city,
      address?.province, address?.country_code?.toUpperCase()].map(clean).filter(Boolean).join(", ") || "Не указан"),
    "Оплата: " + (payment || "Не указана"), "",
    "Клиент: " + (name || "Имя не указано"),
    ...(phone ? ["Телефон: " + phone] : []), ...(email ? ["Email: " + email] : []),
  ]
  // Telegram limits each text message. Keep related lines together whenever they fit.
  const parts: string[] = []
  let part = ""
  for (const line of lines) {
    if (part && part.length + line.length + 1 > 3900) { parts.push(part); part = "" }
    if (part) part += "\n"
    for (const character of line) {
      if (part.length + character.length > 3900) { parts.push(part); part = "" }
      part += character
    }
  }
  if (part) parts.push(part)
  return parts
}
