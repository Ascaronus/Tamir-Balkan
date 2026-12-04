import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { mayShowAdminLink } from "../../../utils/staff-links"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.setHeader("Cache-Control", "private, no-store")
  const actor = req.auth_context
  const db = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  return res.json({ visible: actor?.actor_type === "customer" && !!actor.actor_id && await mayShowAdminLink(db, actor.actor_id) })
}
