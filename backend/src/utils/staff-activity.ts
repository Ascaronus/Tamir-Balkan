import type { Knex } from "knex"
import type { AuthenticatedMedusaRequest, MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { getAuthContextFromJwtToken } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { appointedAccess, grantUserPrefix, isAppointed } from "./staff-access-policy"
import { hasCurrentAdminGrant } from "./staff-links"
import { staffSignInPath } from "./staff-sign-in"

const table = "tamir_staff_activity"

export async function recordStaffActivity(db: Knex, user: string, method: string, path: string, res: MedusaResponse) {
  // Persist before admission so an unavailable journal never permits an unlogged operation.
  const [row] = await db(table).insert({ user_id: user, method, path }).returning("id")
  let finalized = false
  const finish = (status: number) => {
    if (finalized) return
    finalized = true
    void db(table).where({ id: row.id }).update({ status }).catch(() => {
      console.error("Could not finalize staff activity", row.id)
    })
  }
  res.once("finish", () => finish(res.statusCode))
  res.once("close", () => finish(res.writableFinished ? res.statusCode : 499))
}

export async function recordAdminLogin(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const email = (req.body as { email?: unknown })?.email
  if (typeof email === "string" && email.length <= 254) {
    const db = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
    const identity = await db("provider_identity as p").join("auth_identity as a", "a.id", "p.auth_identity_id")
      .where({ "p.provider": "emailpass" }).whereRaw("lower(p.entity_id) = lower(?)", [email])
      .whereNull("a.deleted_at").whereNull("p.deleted_at").first("a.app_metadata")
    const id = identity?.app_metadata?.user_id
    if (isAppointed(id)) await recordStaffActivity(db, id, req.method, "/auth/user/emailpass", res)
  }
  return next()
}

// The native reset validator owns req.auth_context. Observe the authenticated caller
// before validation without replacing the authorization context of a valid reset token.
export async function recordCredentialAction(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const path = req.originalUrl.split("?", 1)[0].replace(/\/+$/, "").toLowerCase()
  if (!/^\/auth\/(?:user|customer)\/emailpass\/(?:reset-password|update)$/.test(path)) return next()
  const { projectConfig: { http } } = req.scope.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
  const signed = getAuthContextFromJwtToken(req.headers.authorization, http.jwtSecret, ["bearer"], ["user"],
    http.jwtPublicKey, http.jwtVerifyOptions ?? http.jwtOptions)
  const session = req.session?.auth_context
  const id = signed?.actor_id || (session?.actor_type === "user" ? session.actor_id : undefined)
  if (id && isAppointed(id)) await recordStaffActivity(req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION), id, req.method, path, res)
  return next()
}

export async function checkAdminGrant(req: AuthenticatedMedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const actor = req.auth_context
  if (actor?.actor_type !== "user" || !isAppointed(actor.actor_id)) return next()
  const db = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  // Use originalUrl because Express strips the mount prefix from req.path. Never store query strings.
  const raw = req.originalUrl.split("?", 1)[0].replace(/\/+$/, "")
  const path = raw.toLowerCase()
  const ordinaryPath = /^\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+$/.test(path) && path.length <= 512
  const safePath = ordinaryPath ? raw.replace(/^(\/admin\/(?:api-keys|invites))\/.+$/i, "$1/[id]") : "/unrecognized"
  await recordStaffActivity(db, actor.actor_id, req.method, safePath, res)
  if (path === "/auth/session" && req.method === "DELETE") return next()
  if (!await hasCurrentAdminGrant(db, actor.actor_id, actor.auth_identity_id)) {
    return res.status(401).json({ message: "Доступ к админке отозван" })
  }
  if (!ordinaryPath || (path.startsWith("/admin/") && !appointedAccess(req.method, path, actor.actor_id.toLowerCase()))) {
    return res.status(403).json({ message: "Для этого действия нужны права штатного администратора" })
  }
  return next()
}

export async function activityPage(db: Knex, target: { userId?: string; customerId?: string }, before?: string, kind?: "actions" | "logins") {
  const query = db(table).select("id", "at", "method", "path", "status").orderBy("id", "desc").limit(21)
  let tracked = isAppointed(target.userId)
  if (target.customerId) {
    const grants = db("tamir_customer_staff_link").where({ customer_id: target.customerId })
      .whereRaw("left(user_id, ?) = ?", [grantUserPrefix.length, grantUserPrefix])
    tracked = Boolean(await grants.clone().first("id"))
    query.whereIn("user_id", grants.select("user_id"))
  } else {
    query.where({ user_id: target.userId })
  }
  if (kind === "logins") query.where({ method: "POST" }).whereIn("path", ["/auth/user/emailpass", staffSignInPath])
  if (kind === "actions") {
    query.whereIn("method", ["VIEW", "POST", "PUT", "PATCH", "DELETE"])
      .whereNotIn("path", ["/auth/token/refresh", "/admin/staff-activity/visits", "/admin/tamir-chat/seen"])
      .whereNot(function () { this.where({ method: "POST", path: "/auth/session" }) })
  } else if (!kind) {
    query.whereNot({ method: "VIEW" })
  }
  if (before) query.where("id", "<", before)
  const rows = await query
  return { tracked, entries: rows.slice(0, 20), next: rows.length > 20 ? String(rows[19].id) : null }
}
