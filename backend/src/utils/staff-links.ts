import { randomUUID } from "node:crypto"
import type { Knex } from "knex"
import { MedusaError } from "@medusajs/framework/utils"

import { grantUserPrefix, isAppointed } from "./staff-access-policy"
const table = "tamir_customer_staff_link"
export const staffLinkSchema = `
  CREATE TABLE IF NOT EXISTS tamir_customer_staff_link (
    id uuid PRIMARY KEY, customer_id text NOT NULL, user_id text NOT NULL,
    linked_by text NOT NULL, linked_at timestamptz NOT NULL DEFAULT now(),
    unlinked_by text, unlinked_at timestamptz
  );
  CREATE TABLE IF NOT EXISTS tamir_staff_sign_in_ticket (
    digest text PRIMARY KEY, link_id uuid NOT NULL REFERENCES tamir_customer_staff_link(id),
    identity_id text NOT NULL, expires_at timestamptz NOT NULL DEFAULT (now() + interval '60 seconds')
  );
  CREATE INDEX IF NOT EXISTS tamir_staff_ticket_expiry ON tamir_staff_sign_in_ticket(expires_at);
  CREATE TABLE IF NOT EXISTS tamir_staff_activity (
    id bigserial PRIMARY KEY, user_id text NOT NULL, at timestamptz NOT NULL DEFAULT now(),
    method text NOT NULL, path text NOT NULL, status integer
  );
  CREATE INDEX IF NOT EXISTS tamir_activity_by_user ON tamir_staff_activity(user_id, id DESC);
  CREATE INDEX IF NOT EXISTS tamir_staff_link_customer_history ON tamir_customer_staff_link(customer_id, user_id);
  CREATE UNIQUE INDEX IF NOT EXISTS tamir_staff_link_customer_active
    ON tamir_customer_staff_link(customer_id) WHERE unlinked_at IS NULL;
  CREATE UNIQUE INDEX IF NOT EXISTS tamir_staff_link_user_active
    ON tamir_customer_staff_link(user_id) WHERE unlinked_at IS NULL;
`

function activeStaff(db: Knex, identityId?: string) {
  return db("user as u").whereNull("u.deleted_at").whereExists(
    db("auth_identity as a").join("provider_identity as p", "p.auth_identity_id", "a.id")
      .whereRaw("a.app_metadata->>'user_id' = u.id").whereNull("a.deleted_at").whereNull("p.deleted_at")
      .modify(query => { if (identityId) query.where("a.id", identityId) })
      .select(db.raw("1"))
  )
}

export async function requireActiveAdmin(db: Knex, actor?: { actor_id: string; actor_type: string; auth_identity_id: string }) {
  if (actor?.actor_type !== "user" || isAppointed(actor.actor_id) || !actor.auth_identity_id ||
      !(await activeStaff(db, actor.auth_identity_id).where("u.id", actor.actor_id).first("u.id"))) {
    throw new MedusaError(MedusaError.Types.FORBIDDEN, "Недостаточно прав для управления связями")
  }
  return actor.actor_id
}

export function searchStaff(db: Knex, query: string) {
  const term = "%" + query.replace(/[\\%_]/g, "\\$&") + "%"
  return activeStaff(db).whereRaw("left(u.id, ?) <> ?", [grantUserPrefix.length, grantUserPrefix]).where(builder => builder.whereILike("u.email", term)
    .orWhereILike("u.first_name", term).orWhereILike("u.last_name", term)
    .orWhereRaw("concat_ws(' ', u.first_name, u.last_name) ILIKE ?", [term]))
    .select("u.id", "u.email", "u.first_name", "u.last_name").orderBy("u.email").limit(20)
}

export async function readStaffLink(db: Knex, customerId: string) {
  const row = await db(table + " as l").leftJoin("user as u", "u.id", "l.user_id")
    .where("l.customer_id", customerId).whereNull("l.unlinked_at")
    .first("l.id", "l.user_id", "u.email", "u.first_name", "u.last_name")
  return row && { ...row, mode: row.user_id.startsWith(grantUserPrefix) ? "admin" : "shortcut" }
}

export function activeStaffLinks(db: Knex) {
  return activeStaff(db).join(table + " as l", "l.user_id", "u.id")
    .join("customer as c", "c.id", "l.customer_id")
    .where("c.has_account", true).whereNull("c.deleted_at").whereNull("l.unlinked_at")
}

export async function mayShowAdminLink(db: Knex, customerId: string) {
  const row = await activeStaffLinks(db).where("c.id", customerId).first("l.id")
  return Boolean(row)
}

export async function linkStaff(db: Knex, customerId: string, userId: string, manager: string) {
  await db.transaction(async trx => {
    const customer = await trx("customer").where({ id: customerId, has_account: true }).whereNull("deleted_at").first("id").forShare()
    if (userId.startsWith(grantUserPrefix)) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Этот администратор привязан к своему покупателю")
    const staff = await activeStaff(trx).where("u.id", userId).first("u.id").forShare()
    if (!customer || !staff) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Нужны действующие аккаунты покупателя и сотрудника")
    const inserted = await trx(table).insert({ id: randomUUID(), customer_id: customerId, user_id: userId, linked_by: manager })
      .onConflict().ignore().returning("id")
    if (!inserted.length && !(await trx(table).where({ customer_id: customerId, user_id: userId }).whereNull("unlinked_at").first("id"))) {
      throw new MedusaError(MedusaError.Types.CONFLICT, "Один из аккаунтов уже связан. Сначала снимите прежнюю связь.")
    }
  })
}

export async function grantCustomerAdmin(db: Knex, customerId: string, manager: string) {
  await db.transaction(async trx => {
    const customer = await trx("customer").where({ id: customerId, has_account: true }).whereNull("deleted_at")
      .first("id", "email", "first_name", "last_name").forUpdate()
    if (!customer) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Покупателю нужна зарегистрированная учётная запись")
    const current = await readStaffLink(trx, customerId)
    if (current?.mode === "admin") return
    if (current) throw new MedusaError(MedusaError.Types.CONFLICT, "Сначала снимите текущую привязку")

    // Authenticate by the existing Medusa identity. An editable profile email alone is insufficient.
    const identities = await trx("auth_identity as a").join("provider_identity as p", "p.auth_identity_id", "a.id")
      .whereRaw("a.app_metadata->>'customer_id' = ?", [customerId])
      .where({ "p.provider": "emailpass" }).whereRaw("lower(p.entity_id) = lower(?)", [customer.email])
      .whereNull("a.deleted_at").whereNull("p.deleted_at").select("a.id", "a.app_metadata").forUpdate()
    const identity = identities[0]
    if (identities.length !== 1 || Object.keys(identity.app_metadata).some(key => key !== "customer_id") ||
        await trx("user").whereRaw("lower(email) = lower(?)", [customer.email]).whereNull("deleted_at").first("id")) {
      throw new MedusaError(MedusaError.Types.CONFLICT, "Проверьте учётную запись покупателя и существующего администратора с этой почтой")
    }
    const userId = grantUserPrefix + randomUUID()
    await trx("user").insert({ id: userId, email: customer.email, first_name: customer.first_name, last_name: customer.last_name })
    await trx("auth_identity").where({ id: identity.id }).update({
      app_metadata: { ...identity.app_metadata, user_id: userId }, updated_at: trx.fn.now(),
    })
    await trx(table).insert({ id: randomUUID(), customer_id: customerId, user_id: userId, linked_by: manager })
  })
}

export function activeAdminGrants(db: Knex) {
  return db(table + " as l").join("user as u", "u.id", "l.user_id")
    .join("customer as c", "c.id", "l.customer_id").join("auth_identity as a", function () {
      this.on(db.raw("a.app_metadata->>'user_id' = u.id")).andOn(db.raw("a.app_metadata->>'customer_id' = c.id"))
    }).where({ "c.has_account": true })
    .whereNull("l.unlinked_at").whereNull("u.deleted_at").whereNull("c.deleted_at").whereNull("a.deleted_at")
}

export async function hasCurrentAdminGrant(db: Knex, userId: string, identityId: string) {
  if (!userId.startsWith(grantUserPrefix)) return true
  const grant = await activeAdminGrants(db).where({ "l.user_id": userId, "a.id": identityId }).first("l.id")
  return Boolean(grant)
}

export async function unlinkStaff(db: Knex, customerId: string, linkId: string, manager: string) {
  await db.transaction(async trx => {
    // Serialize with grants, including retried requests from an older customer card.
    await trx("customer").where({ id: customerId }).first("id").forUpdate()
    const link = await trx(table).where({ customer_id: customerId }).whereNull("unlinked_at").first().forUpdate()
    if (!link) return
    if (link.id !== linkId) throw new MedusaError(MedusaError.Types.CONFLICT, "Связь изменилась. Обновите карточку.")
    if (link.user_id.startsWith(grantUserPrefix)) {
      await trx("auth_identity").whereRaw("app_metadata->>'user_id' = ?", [link.user_id])
        .update({ app_metadata: trx.raw("app_metadata - 'user_id'"), updated_at: trx.fn.now() })
      await trx("user").where({ id: link.user_id }).whereNull("deleted_at")
        .update({ deleted_at: trx.fn.now(), updated_at: trx.fn.now() })
    }
    await trx(table).where({ id: link.id }).update({ unlinked_at: trx.fn.now(), unlinked_by: manager })
  })
}
