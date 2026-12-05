import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { isAppointed } from "../../../../utils/staff-access-policy"
import { visitPath } from "../../../../utils/staff-pages"

export async function POST(req: AuthenticatedMedusaRequest<{ page?: unknown }>, res: MedusaResponse) {
  const id = req.auth_context.actor_id
  if (!isAppointed(id)) return res.sendStatus(403)
  const page = req.body?.page
  if (typeof page !== "string" || page.length > 180 || visitPath(page) !== page) return res.sendStatus(400)
  const db = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  await db("tamir_staff_activity").insert({ user_id: id, method: "VIEW", path: page, status: 200 })
  return res.sendStatus(204)
}
