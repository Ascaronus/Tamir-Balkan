import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import {
  ContainerRegistrationKeys,
  ProductEvents,
  PricingEvents,
  InventoryEvents,
} from "@medusajs/framework/utils"
import { invalidate } from "../utils/product-feed/service"

export default async function markDirty({ container }: SubscriberArgs<unknown>) {
  if (!process.env.MEDUSA_PUBLIC_BACKEND_URL) return
  await invalidate(container.resolve(ContainerRegistrationKeys.PG_CONNECTION))
}
export const config: SubscriberConfig = {
  event: [
    ...Object.values(ProductEvents),
    ...Object.values(PricingEvents),
    ...Object.values(InventoryEvents),
    ...[
      "product",
      "product-variant",
      "product-category",
      "price",
      "price-list",
      "promotion",
      "inventory-level",
      "inventory-item",
      "reservation-item",
      "translation",
      "sales-channel",
    ]
      .flatMap((subject) => ["created", "updated", "deleted"].map((verb) => subject + "." + verb))
      .concat(["order.placed", "order.canceled"]),
  ],
  context: { subscriberId: "tamir-product-feed" },
}
