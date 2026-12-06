import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { orderOrigin, settingsTable, queueTable } from "../utils/order-telegram/config"

export default async function orderTelegram({ event: { data }, container }: SubscriberArgs<{ id: string }>) {
  const origin = orderOrigin()
  if (!origin) return
  const db = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  await db.transaction(async trx => {
    const config = await trx(settingsTable).where({ origin, enabled: true }).forShare().first()
    if (!config?.chat_id) return
    // The TAMIR checkout marks its cart. Native completion also creates the order-cart link.
    const order = await trx("order as o").join("order_cart as l", "l.order_id", "o.id")
      .join("cart as c", "c.id", "l.cart_id").where({ "o.id": data.id, "o.is_draft_order": false })
      .whereRaw("o.metadata->>'tamir_checkout_source' = ?", ["storefront"])
      .where("o.created_at", ">=", config.enabled_since)
      .whereNull("o.deleted_at").whereNull("l.deleted_at").whereNotNull("c.completed_at").select("o.display_id").first()
    if (order) await trx(queueTable).insert({
      order_id: data.id, display_id: order.display_id, origin, chat_id: config.chat_id,
    }).onConflict("order_id").ignore()
  })
}

export const config: SubscriberConfig = { event: "order.placed", context: { subscriberId: "tamir-telegram-order" } }
