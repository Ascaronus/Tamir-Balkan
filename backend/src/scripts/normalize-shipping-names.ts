import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

// Imported and previously configured options keep their IDs, prices and fulfillment rules.
export default async function normalizeShippingNames({ container }: ExecArgs) {
  const db = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  await db.raw(`UPDATE shipping_option SET name = btrim(name), updated_at = now()
    WHERE deleted_at IS NULL AND name <> btrim(name) AND btrim(name) <> ''`)
}
