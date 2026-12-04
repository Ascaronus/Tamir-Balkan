import { randomUUID } from "node:crypto"
import type { Knex } from "knex"
import { MedusaError } from "@medusajs/framework/utils"

const table = "tamir_customer_staff_link"
export const staffLinkSchema = `
  CREATE TABLE IF NOT EXISTS tamir_customer_staff_link (
    id uuid PRIMARY KEY, customer_id text NOT NULL, user_id text NOT NULL,
    linked_by text NOT NULL, linked_at timestamptz NOT NULL DEFAULT now(),
    unlinked_by text, unlinked_at timestamptz
  );
  CREATE UNIQUE INDEX IF NOT EXISTS tamir_staff_link_customer_active
    ON tamir_customer_staff_link(customer_id) WHERE unlinked_at IS NULL;
  CREATE UNIQUE INDEX IF NOT EXISTS tamir_staff_link_user_active
    ON tamir_customer_staff_link(user_id) WHERE unlinked_at IS NULL;
`

function activeStaff(db: Knex) {
  return db("user as u").whereNull("u.deleted_at").whereExists(
    db("auth_identity as a").join("provider_identity as p", "p.auth_identity_id", "a.id")
      .whereRaw("a.app_metadata->>'user_id' = u.id").whereNull("a.deleted_at").whereNull("p.deleted_at")
      .select(db.raw("1"))
  )
}

export async function requireLinkManager(db: Knex, actor?: { actor_id: string; actor_type: string }) {
  const managers = (process.env.STAFF_LINK_MANAGER_IDS || "").split(",").map(s => s.trim()).filter(Boolean)
  if (actor?.actor_type !== "user" || !managers.includes(actor.actor_id) ||
      !(await activeStaff(db).where("u.id", actor.actor_id).first("u.id"))) {
    throw new MedusaError(MedusaError.Types.FORBIDDEN, "Недостаточно прав для управления связями")
  }
  return actor.actor_id
}

export function searchStaff(db: Knex, query: string) {
  const term = "%" + query.replace(/[\\%_]/g, "\\$&") + "%"
  return activeStaff(db).where(builder => builder.whereILike("u.email", term)
    .orWhereILike("u.first_name", term).orWhereILike("u.last_name", term)
    .orWhereRaw("concat_ws(' ', u.first_name, u.last_name) ILIKE ?", [term]))
    .select("u.id", "u.email", "u.first_name", "u.last_name").orderBy("u.email").limit(20)
}

export function readStaffLink(db: Knex, customerId: string) {
  return db(table + " as l").leftJoin("user as u", "u.id", "l.user_id")
    .where("l.customer_id", customerId).whereNull("l.unlinked_at")
    .first("l.id", "l.user_id", "u.email", "u.first_name", "u.last_name")
}

export async function mayShowAdminLink(db: Knex, customerId: string) {
  const row = await activeStaff(db).join(table + " as l", "l.user_id", "u.id")
    .join("customer as c", "c.id", "l.customer_id").where("c.id", customerId)
    .where("c.has_account", true).whereNull("c.deleted_at").whereNull("l.unlinked_at").first("l.id")
  return Boolean(row)
}

export async function linkStaff(db: Knex, customerId: string, userId: string, manager: string) {
  await db.transaction(async trx => {
    const customer = await trx("customer").where({ id: customerId, has_account: true }).whereNull("deleted_at").first("id").forShare()
    const staff = await activeStaff(trx).where("u.id", userId).first("u.id").forShare()
    if (!customer || !staff) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Нужны действующие аккаунты покупателя и сотрудника")
    const inserted = await trx(table).insert({ id: randomUUID(), customer_id: customerId, user_id: userId, linked_by: manager })
      .onConflict().ignore().returning("id")
    if (!inserted.length && !(await trx(table).where({ customer_id: customerId, user_id: userId }).whereNull("unlinked_at").first("id"))) {
      throw new MedusaError(MedusaError.Types.CONFLICT, "Один из аккаунтов уже связан. Сначала снимите прежнюю связь.")
    }
  })
}

export async function unlinkStaff(db: Knex, customerId: string, linkId: string, manager: string) {
  // The displayed link ID protects a replacement link from a stale browser tab.
  const changed = await db(table).where({ id: linkId, customer_id: customerId }).whereNull("unlinked_at")
    .update({ unlinked_at: db.fn.now(), unlinked_by: manager })
  if (!changed && await readStaffLink(db, customerId)) {
    throw new MedusaError(MedusaError.Types.CONFLICT, "Связь изменилась. Обновите карточку.")
  }
}
