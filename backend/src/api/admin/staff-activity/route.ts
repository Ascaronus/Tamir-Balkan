import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { activityPage } from "../../../utils/staff-activity"
import { isAppointed } from "../../../utils/staff-access-policy"
import { requireActiveAdmin } from "../../../utils/staff-links"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.setHeader("Cache-Control", "private, no-store")
  const db = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const actor = req.auth_context
  const { user_id, customer_id, before, kind } = req.query
  if ((kind !== undefined && kind !== "logins" && kind !== "actions") || Boolean(user_id) === Boolean(customer_id) ||
      [user_id, customer_id].some(value => value !== undefined && (typeof value !== "string" || !/^[\w-]{1,150}$/.test(value))) ||
      (before !== undefined && (typeof before !== "string" || !/^[1-9]\d{0,17}$/.test(before)))) {
    return res.status(400).json({ message: "Некорректный запрос журнала" })
  }
  const userId = user_id === "me" ? actor.actor_id : user_id as string | undefined
  if (isAppointed(actor.actor_id)) {
    if (userId !== actor.actor_id) return res.sendStatus(403)
  } else {
    await requireActiveAdmin(db, actor)
  }
  return res.json(await activityPage(db, { userId, customerId: customer_id as string | undefined }, before as string | undefined, kind as "actions" | "logins" | undefined))
}
