import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { mayShowAdminLink } from "../../../utils/staff-links"
import { beginStaffSignIn } from "../../../utils/staff-sign-in"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.setHeader("Cache-Control", "private, no-store")
  const actor = req.auth_context
  const db = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  return res.json({ visible: actor?.actor_type === "customer" && !!actor.actor_id && await mayShowAdminLink(db, actor.actor_id) })
}

export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.setHeader("Cache-Control", "private, no-store")
  const result = await beginStaffSignIn(req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION), req.auth_context)
  if (!result) return res.sendStatus(403)
  return res.json(result)
}
