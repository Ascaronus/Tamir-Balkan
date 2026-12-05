import { createHash, randomBytes } from "node:crypto"
import type { Knex } from "knex"
import type { AuthContext } from "@medusajs/framework/http"
import { activeAdminGrants, activeStaffLinks } from "./staff-links"
import { isAppointed } from "./staff-access-policy"

const tickets = "tamir_staff_sign_in_ticket"
export const staffSignInPath = "/store/customer-admin-session"

const digest = (code: string) => createHash("sha256").update(code).digest("hex")

export async function beginStaffSignIn(db: Knex, actor: AuthContext) {
  if (actor.actor_type !== "customer" || !actor.auth_identity_id) return null
  const link = await activeStaffLinks(db).where("l.customer_id", actor.actor_id).first("l.id", "l.user_id")
  if (!link) return null
  if (!isAppointed(link.user_id)) return { mode: "shortcut" }
  const grant = await activeAdminGrants(db).where({ "l.id": link.id, "a.id": actor.auth_identity_id }).first("l.id")
  if (!grant) return null
  const code = randomBytes(32).toString("hex")
  await db.transaction(async trx => {
    await trx(tickets).where("expires_at", "<=", trx.fn.now()).delete()
    await trx(tickets).insert({ digest: digest(code), link_id: link.id, identity_id: actor.auth_identity_id })
  })
  return { mode: "admin", code }
}

export async function consumeStaffSignIn(db: Knex, code: string): Promise<AuthContext | null> {
  return db.transaction(async trx => {
    const [ticket] = await trx(tickets).where({ digest: digest(code) }).where("expires_at", ">", trx.fn.now())
      .delete().returning(["link_id", "identity_id"])
    if (!ticket) return null
    const grant = await activeAdminGrants(trx).where({ "l.id": ticket.link_id, "a.id": ticket.identity_id })
      .first("l.user_id", "l.customer_id", "a.id")
    if (!grant || !isAppointed(grant.user_id)) return null
    return { actor_type: "user", actor_id: grant.user_id, auth_identity_id: grant.id,
      app_metadata: { user_id: grant.user_id, customer_id: grant.customer_id }, user_metadata: {} }
  })
}
