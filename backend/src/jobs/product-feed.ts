import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { run, audit } from "../utils/product-feed/service"

export default async function refreshFeed(container: MedusaContainer) {
  if (!process.env.MEDUSA_PUBLIC_BACKEND_URL) return
  const db = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  await audit(db)
  await run(db, "Планировщик")
}
export const config = { name: "tamir-product-feed", schedule: { interval: 30000, concurrency: "forbid" as const } }
