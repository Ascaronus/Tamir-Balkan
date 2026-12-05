import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { activeAdminGrants, activeStaffLinks } from "../../../utils/staff-links"
import { grantUserPrefix } from "../../../utils/staff-access-policy"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.setHeader("Cache-Control", "private, no-store")
  const { kind, ids } = req.query
  const requested = typeof ids === "string" ? ids.split(",") : []
  if ((kind !== "customers" && kind !== "users") || !requested.length || requested.length > 100 ||
      requested.some(id => !/^[\w-]{1,150}$/.test(id))) {
    return res.status(400).json({ message: "Некорректный список аккаунтов" })
  }
  const db = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const field = kind === "customers" ? "l.customer_id" : "l.user_id"
  const prefix = [grantUserPrefix.length, grantUserPrefix]
  const grants = activeAdminGrants(db).whereIn(field, requested)
    .whereRaw("left(l.user_id, ?) = ?", prefix).select({ id: field, mode: db.raw("'admin'") })
  const shortcuts = activeStaffLinks(db).whereIn(field, requested)
    .whereRaw("left(l.user_id, ?) <> ?", prefix).select({ id: field, mode: db.raw("'shortcut'") })
  const rows = await grants.union(shortcuts)
  return res.json({
    ids: rows.filter(row => row.mode === "admin").map(row => row.id),
    linked_ids: rows.filter(row => row.mode === "shortcut").map(row => row.id),
  })
}
