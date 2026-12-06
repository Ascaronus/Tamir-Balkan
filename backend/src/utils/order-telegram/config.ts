import type { Knex } from "knex"
import type { ChatConfig } from "../../shared/chat-config"
import { ChatError } from "../chat/security"
import { telegram, type Transport } from "../chat/providers"

export const settingsTable = "tamir_order_telegram_settings"
export const queueTable = "tamir_order_telegram_delivery"
export const orderTelegramSchema = `
  CREATE TABLE IF NOT EXISTS tamir_order_telegram_settings (
    origin text PRIMARY KEY, enabled boolean NOT NULL, chat_id text NOT NULL, enabled_since timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS tamir_order_telegram_delivery (
    order_id text PRIMARY KEY, display_id integer NOT NULL, origin text NOT NULL, chat_id text NOT NULL,
    state text NOT NULL DEFAULT 'pending', thread_id bigint, next_part integer NOT NULL DEFAULT 0,
    encrypted_card text, attempts integer NOT NULL DEFAULT 0, error_code text,
    next_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS tamir_order_telegram_pending ON tamir_order_telegram_delivery(origin, state, next_at);
  -- chat_id on the order settings is a snapshot of the support group for the queue.
  -- Update it under the same transaction as the group change, including during upgrades.
  CREATE OR REPLACE FUNCTION tamir_order_telegram_follow_group(destination text) RETURNS void LANGUAGE sql AS $$
    WITH changed AS (
      UPDATE tamir_order_telegram_settings SET chat_id = destination, enabled_since = now()
      WHERE chat_id IS DISTINCT FROM destination RETURNING origin
    )
    UPDATE tamir_order_telegram_delivery d SET state = 'stopped', encrypted_card = NULL, updated_at = now()
    FROM changed WHERE d.origin = changed.origin AND d.state = 'pending' AND d.chat_id <> destination;
  $$;
  CREATE OR REPLACE FUNCTION tamir_order_telegram_group_changed() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      PERFORM tamir_order_telegram_follow_group(coalesce(btrim(NEW.config #>> '{telegram,chatId}'), ''));
      RETURN NEW;
    END;
  $$;
  CREATE OR REPLACE TRIGGER tamir_order_telegram_support_group AFTER UPDATE OF config ON tamir_chat_settings
    FOR EACH ROW WHEN (OLD.config #>> '{telegram,chatId}' IS DISTINCT FROM NEW.config #>> '{telegram,chatId}')
    EXECUTE FUNCTION tamir_order_telegram_group_changed();
  SELECT tamir_order_telegram_follow_group(coalesce(btrim(config #>> '{telegram,chatId}'), ''))
    FROM tamir_chat_settings WHERE id = 1;
`

export function orderOrigin() {
  const url = process.env.MEDUSA_PUBLIC_BACKEND_URL
  if (!url) return null
  const origin = new URL(url)
  return ["https:", "http:"].includes(origin.protocol) ? origin.origin : null
}

export async function privateForum(db: Knex, chatId: string, transport: Transport) {
  const group = await telegram(db, "getChat", { chat_id: chatId }, transport)
  if (String(group.id) !== chatId || group.type !== "supergroup" || !group.is_forum || group.username || group.active_usernames?.length)
    throw new ChatError(400, "ORDER_PRIVATE_FORUM_REQUIRED")
}

async function supportGroup(db: Knex) {
  const row = await db("tamir_chat_settings").where({ id: 1 }).select("config").forShare().first()
  return String((row?.config as ChatConfig | undefined)?.telegram?.chatId ?? "").trim()
}

export async function deliverySettings(db: Knex, orderId?: string) {
  const origin = orderOrigin()
  const config = origin && await db(settingsTable).where({ origin }).first()
  const recent = origin ? await db(queueTable).where({ origin }).orderBy("updated_at", "desc").limit(25)
    .modify(query => { if (orderId) query.where({ order_id: orderId }) })
    .select("order_id", "display_id", "chat_id", "state", "error_code") : []
  return { enabled: config?.enabled ?? false, chatId: await supportGroup(db), recent }
}

export async function configureOrders(db: Knex, input: { enabled?: unknown }, transport: Transport = fetch) {
  const origin = orderOrigin()
  if (!origin) throw new ChatError(400, "PUBLIC_BACKEND_URL_REQUIRED")
  if (typeof input?.enabled !== "boolean") throw new ChatError(400, "INVALID_CHAT_SETTINGS")
  const chatId = await supportGroup(db)
  if (input.enabled) {
    if (!/^-100\d{1,17}$/.test(chatId)) throw new ChatError(400, "ORDER_FORUM_ID_REQUIRED")
    await privateForum(db, chatId, transport)
    const bot = await telegram(db, "getMe", {}, transport)
    const member = await telegram(db, "getChatMember", { chat_id: chatId, user_id: bot.id }, transport)
    if (member.status !== "administrator" || !member.can_manage_topics) throw new ChatError(400, "TELEGRAM_ADMIN_RIGHTS_REQUIRED")
  }
  await db.transaction(async trx => {
    if (await supportGroup(trx) !== chatId) throw new ChatError(409, "CHAT_SETTINGS_CHANGED")
    await trx(settingsTable).insert({ origin, enabled: input.enabled, chat_id: chatId }).onConflict("origin").merge({
      enabled: input.enabled, chat_id: chatId,
      enabled_since: trx.raw("CASE WHEN NOT ?? OR ?? <> ? THEN now() ELSE ?? END",
        [settingsTable + ".enabled", settingsTable + ".chat_id", chatId, settingsTable + ".enabled_since"]),
    })
    const pending = trx(queueTable).where({ origin, state: "pending" })
    if (input.enabled) pending.whereNot({ chat_id: chatId })
    await pending.update({ state: "stopped", encrypted_card: null, updated_at: trx.fn.now() })
  })
  return deliverySettings(db)
}
