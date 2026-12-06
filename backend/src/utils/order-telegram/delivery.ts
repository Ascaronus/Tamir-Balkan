import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { ChatError, decryptSecret, encryptSecret } from "../chat/security"
import { telegram, type Transport } from "../chat/providers"
import { loadCard } from "./card"
import { orderOrigin, privateForum, queueTable, settingsTable } from "./config"

export async function deliverOrder(container: MedusaContainer, transport: Transport = fetch) {
  const origin = orderOrigin()
  if (!origin) return false
  const db = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  // A dead worker may have sent its POST. Never repeat it on the strength of a timeout alone.
  await db(queueTable).where({ origin, state: "sending" }).where("updated_at", "<", new Date(Date.now() - 300000))
    .update({ state: "review", error_code: "DELIVERY_UNKNOWN", updated_at: db.fn.now(), encrypted_card: null })
  const task = await db.transaction(async trx => {
    const config = await trx(settingsTable).where({ origin, enabled: true }).forShare().first()
    if (!config) return
    const row = await trx(queueTable).where({ origin, chat_id: config.chat_id, state: "pending" })
      .where("next_at", "<=", trx.fn.now()).orderBy("next_at").forUpdate().skipLocked().first()
    if (!row) return
    await trx(queueTable).where({ order_id: row.order_id }).update({ state: "sending", updated_at: trx.fn.now() })
    return { ...row, enabledSince: config.enabled_since }
  })
  if (!task) return false

  const row = () => db(queueTable).where({ order_id: task.order_id, state: "sending" })
  // Serialize a retry or the next part with changes to the destination.
  async function finish(state: string, changes: Record<string, unknown>) {
    await db.transaction(async trx => {
      if (state === "pending") {
        const config = await trx(settingsTable).where({ origin, enabled: true, chat_id: task.chat_id }).forShare().first()
        if (!config || config.enabled_since.getTime() !== task.enabledSince.getTime()) state = "stopped"
      }
      await trx(queueTable).where({ order_id: task.order_id, state: "sending" }).update({
        ...changes, state, updated_at: trx.fn.now(), ...(state !== "pending" && { encrypted_card: null }),
      })
    })
  }
  let writing = false
  try {
    // Recheck the destination before disclosing order data, even if a group was made public after setup.
    await privateForum(db, task.chat_id, transport)
    let parts: string[]
    if (task.encrypted_card) parts = JSON.parse(decryptSecret(task.encrypted_card))
    else {
      parts = await loadCard(container, task.order_id)
      await row().update({ encrypted_card: encryptSecret(JSON.stringify(parts)) })
    }
    const config = await db(settingsTable).where({ origin, enabled: true, chat_id: task.chat_id }).first()
    if (!config || config.enabled_since.getTime() !== task.enabledSince.getTime()) {
      await row().update({ state: "stopped", encrypted_card: null, updated_at: db.fn.now() })
      return true
    }
    writing = true
    if (!task.thread_id) {
      const result = await telegram(db, "createForumTopic", { chat_id: task.chat_id, name: `Заказ №${task.display_id}` }, transport)
      if (!Number.isSafeInteger(result?.message_thread_id) || result.message_thread_id <= 0) throw Error("Missing topic confirmation")
      await finish("pending", { thread_id: result.message_thread_id, attempts: 0, error_code: null })
    } else {
      const last = task.next_part + 1 === parts.length
      const result = await telegram(db, "sendMessage", {
        chat_id: task.chat_id, message_thread_id: Number(task.thread_id), text: parts[task.next_part],
        link_preview_options: { is_disabled: true },
        ...(last && { reply_markup: { inline_keyboard: [[{ text: "Открыть в Medusa", url: origin + "/app/orders/" + encodeURIComponent(task.order_id) }]] } }),
      }, transport)
      if (!Number.isSafeInteger(result?.message_id) || result.message_id <= 0) throw Error("Missing message confirmation")
      await finish(last ? "sent" : "pending", { next_part: task.next_part + 1, attempts: 0, error_code: null })
    }
  } catch (e) {
    const ambiguous = writing && (!(e instanceof ChatError) || e.code === "TELEGRAM_UNAVAILABLE")
    const attempts = task.attempts + 1
    const state = ambiguous ? "review" : attempts >= 8 ? "failed" : "pending"
    await finish(state, { attempts,
      error_code: ambiguous ? "DELIVERY_UNKNOWN" : e instanceof ChatError ? e.code : "ORDER_CARD_UNAVAILABLE",
      next_at: new Date(Date.now() + Math.min(3600000, 5000 * 2 ** attempts)),
    })
  }
  return true
}
