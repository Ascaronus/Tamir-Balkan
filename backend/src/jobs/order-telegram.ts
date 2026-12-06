import type { MedusaContainer } from "@medusajs/framework/types"
import { deliverOrder } from "../utils/order-telegram/delivery"

export default async function sendOrderNotifications(container: MedusaContainer) {
  for (let n = 0; n < 20; n++) if (!await deliverOrder(container)) break
}
export const config = { name: "tamir-order-telegram", schedule: { interval: 10000, concurrency: "forbid" as const } }
