import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { orderOrigin, queueTable, settingsTable } from "../../../../../utils/order-telegram/config"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.setHeader("Cache-Control", "no-store")
  const { id } = req.params
  await req.scope.resolve(Modules.ORDER).retrieveOrder(id, { select: ["id"] })
  const db = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const origin = orderOrigin()
  if (!origin) return res.json({ enabled: false, delivery: null })
  const [settings, delivery] = await Promise.all([
    db(settingsTable).where({ origin }).select("enabled").first(),
    db(queueTable).where({ origin, order_id: id }).select("order_id", "display_id", "state", "error_code").first(),
  ])
  return res.json({ enabled: settings?.enabled ?? false, delivery: delivery ?? null })
}
