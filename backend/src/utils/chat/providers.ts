import { publicBackendOrigin } from './public-backend-origin'
import type { Knex } from 'knex'
import { secret, settings } from './settings'
import { ChatError, safeCode } from './security'
import { serbianLatin } from '../google-translate'
import { plainText } from '../rozetka-preview'
export type Transport = typeof fetch
export async function telegram(db: Knex, method: string, body: any = {}, transport: Transport = fetch) {
  const token = await secret(db, 'telegram')
  if (!token) throw new ChatError(503, 'TELEGRAM_NOT_CONFIGURED')
  try {
    const response = await transport(`https://api.telegram.org/bot${token}/${method}`, {
        method: 'POST',
        headers: body instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
        body: body instanceof FormData ? body : JSON.stringify(body),
        signal: AbortSignal.timeout(12000),
      }),
      data = await response.json()
    if (response.status >= 500) throw new ChatError(502, 'TELEGRAM_UNAVAILABLE')
    if (!response.ok || !data.ok)
      throw new ChatError(502, response.status === 429 ? 'TELEGRAM_RATE_LIMIT' : 'TELEGRAM_REQUEST_FAILED')
    return data.result
  } catch (e) {
    if (e instanceof ChatError) throw e
    throw new ChatError(502, 'TELEGRAM_UNAVAILABLE')
  }
}
export async function translate(db: Knex, text: string, target: string, transport: Transport = fetch) {
  const key = (await secret(db, 'google')) || process.env.GOOGLE_TRANSLATE_API_KEY
  if (!key || key === 'YOUR_GOOGLE_KEY') throw new ChatError(503, 'TRANSLATION_NOT_CONFIGURED')
  try {
    const response = await transport('https://translation.googleapis.com/language/translate/v2', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key },
      body: JSON.stringify({ q: text, target, format: 'text' }),
      signal: AbortSignal.timeout(12000),
    })
    if (!response.ok)
      throw new ChatError(
        502,
        response.status === 403
          ? 'TRANSLATION_ACCESS_DENIED'
          : response.status === 429
            ? 'TRANSLATION_QUOTA'
            : 'TRANSLATION_FAILED',
      )
    const row = (await response.json())?.data?.translations?.[0]
    if (typeof row?.translatedText !== 'string' || !row.translatedText.trim())
      throw new ChatError(502, 'TRANSLATION_INVALID_RESPONSE')
    const translated = plainText(row.translatedText)
    if (!translated.trim()) throw new ChatError(502, 'TRANSLATION_INVALID_RESPONSE')
    return {
      text: target === 'sr' ? serbianLatin(translated) : translated,
      source: row.detectedSourceLanguage || target,
    }
  } catch (e) {
    if (e instanceof ChatError) throw e
    throw new ChatError(502, 'TRANSLATION_UNAVAILABLE')
  }
}
export async function connection(db: Knex, service: string, run: () => Promise<any>) {
  try {
    const details = await run()
    await db('tamir_chat_connection')
      .insert({ service, state: 'ok', details: JSON.stringify(details), checked_at: new Date() })
      .onConflict('service')
      .merge()
    return { state: 'ok', ...details }
  } catch (e) {
    await db('tamir_chat_connection')
      .insert({ service, state: 'error', details: JSON.stringify({ code: safeCode(e) }), checked_at: new Date() })
      .onConflict('service')
      .merge()
    throw e
  }
}
export async function checkTelegram(db: Knex, transport: Transport = fetch) {
  return connection(db, 'telegram', async () => {
    const { config } = await settings(db)
    if (!config.telegram.chatId) throw new ChatError(400, 'TELEGRAM_GROUP_REQUIRED')
    const bot = await telegram(db, 'getMe', {}, transport),
      group = await telegram(db, 'getChat', { chat_id: config.telegram.chatId }, transport)
    if (!['group', 'supergroup'].includes(group.type) || group.username)
      throw new ChatError(400, 'TELEGRAM_PRIVATE_GROUP_REQUIRED')
    if (config.telegram.topics && !group.is_forum) throw new ChatError(400, 'TELEGRAM_FORUM_REQUIRED')
    const rights = await telegram(db, 'getChatMember', { chat_id: group.id, user_id: bot.id }, transport)
    if (rights.status !== 'administrator' || (config.telegram.topics && !rights.can_manage_topics))
      throw new ChatError(400, 'TELEGRAM_ADMIN_RIGHTS_REQUIRED')
    const webhook = await telegram(db, 'getWebhookInfo', {}, transport)
    return {
      botId: String(bot.id),
      botName: bot.username,
      groupId: String(group.id),
      groupName: group.title,
      webhookConfigured: Boolean(webhook.url),
      pendingUpdates: webhook.pending_update_count || 0,
      webhookError: Boolean(webhook.last_error_date),
    }
  })
}
export async function installWebhook(db: Knex) {
  const base = publicBackendOrigin()
  if (!base) throw new ChatError(503, 'PUBLIC_BACKEND_URL_REQUIRED')
  const url = new URL('/hooks/tamir-chat', base)
  if (url.protocol !== 'https:') throw new ChatError(400, 'HTTPS_WEBHOOK_REQUIRED')
  const value = await secret(db, 'webhook')
  if (!value) throw new ChatError(503, 'TELEGRAM_NOT_CONFIGURED')
  await telegram(db, 'setWebhook', {
    url: url.toString(),
    secret_token: value,
    allowed_updates: ['message'],
    drop_pending_updates: false,
  })
  return { installed: true }
}
