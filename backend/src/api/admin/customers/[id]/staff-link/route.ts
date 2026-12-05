import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { z } from "zod"
import { grantCustomerAdmin, linkStaff, readStaffLink, requireLinkManager, searchStaff, unlinkStaff } from "../../../../../utils/staff-links"

const change = z.discriminatedUnion("action", [
  z.object({ action: z.literal("grant_admin") }).strict(),
  z.object({ action: z.literal("link"), user_id: z.string().min(1).max(255) }).strict(),
  z.object({ action: z.literal("unlink"), link_id: z.string().uuid() }).strict(),
])

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.setHeader("Cache-Control", "private, no-store")
  const db = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  await requireLinkManager(db, req.auth_context)
  const q = req.query.q
  if (q !== undefined) {
    if (typeof q !== "string" || q.length > 254) return res.status(400).json({ message: "Некорректная строка поиска" })
    return res.json({ users: q.trim() ? await searchStaff(db, q.trim()) : [] })
  }
  return res.json({ link: await readStaffLink(db, req.params.id) ?? null })
}

export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  res.setHeader("Cache-Control", "private, no-store")
  const db = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const manager = await requireLinkManager(db, req.auth_context)
  const parsed = change.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: "Некорректные данные привязки" })
  if (parsed.data.action === "link") await linkStaff(db, req.params.id, parsed.data.user_id, manager)
  else if (parsed.data.action === "grant_admin") await grantCustomerAdmin(db, req.params.id, manager)
  else await unlinkStaff(db, req.params.id, parsed.data.link_id, manager)
  return res.json({ link: await readStaffLink(db, req.params.id) ?? null })
}
