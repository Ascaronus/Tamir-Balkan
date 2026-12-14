import type { Knex } from "knex"
import { z } from "zod"
import type { Report } from "../../shared/product-feed"
import { catalog, FeedError, market } from "./catalog"
import { generate } from "./xml"
import { inspect, type Evidence } from "./probes"

const state = "tamir_feed_state",
  versions = "tamir_feed_version",
  logs = "tamir_feed_log",
  checks = "tamir_feed_check"
const id = z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/)
const settings = z
  .object({
    keyId: id.optional(),
    minutes: z.number().int().min(1).max(5),
    excludedProducts: z.array(id).max(10000),
    excludedCategories: z.array(id).max(2000),
    googleCategories: z.record(id, z.string().regex(/^[1-9]\d{0,8}$/)),
  })
  .strict()
export const command = z.discriminatedUnion("action", [
  z.object({ action: z.literal("settings"), revision: z.number().int(), settings }).strict(),
  z
    .object({ action: z.literal("restore"), revision: z.number().int(), version: z.string().regex(/^\d{1,18}$/) })
    .strict(),
  z.object({ action: z.enum(["pause", "resume", "refresh", "validate"]), revision: z.number().int() }).strict(),
])
export type Command = z.infer<typeof command>
function current(db: Knex) {
  return db(state).where({ id: 1 })
}
async function log(db: Knex, actor: string, action: string, message: string, report?: Report) {
  const exclusions = report?.rows.filter((r) => r.error).map((r) => ({ sku: r.sku, reason: r.error }))
  await db(logs).insert({
    actor,
    action,
    message,
    exclusions: exclusions?.length ? JSON.stringify(exclusions) : null,
  })
  await db(logs).whereNotIn("id", db(logs).select("id").orderBy("id", "desc").limit(300)).delete()
}
export async function invalidate(db: Knex) {
  await current(db).increment("dirty", 1)
}
export async function dashboard(db: Knex, write: boolean) {
  const s = await current(db).first()
  const version = s.active ? await db(versions).where({ id: s.active, site: market().site }).first("report") : null
  const channels = write
    ? await db("api_key")
        .select("id", "title")
        .where({ type: "publishable" })
        .whereNull("deleted_at")
        .whereNull("revoked_at")
        .orderBy("created_at")
    : []
  const history = await db(versions)
    .where({ site: market().site })
    .select("id", "created", "total")
    .orderBy("id", "desc")
  const journal = await db(logs).select("id", "at", "actor", "action", "message").orderBy("id", "desc").limit(100)
  const recent = await db(logs)
    .select("id", "exclusions")
    .whereNotNull("exclusions")
    .orderBy("id", "desc")
    .limit(5)
  for (const row of journal) row.exclusions = recent.find((r) => r.id === row.id)?.exclusions
  const retries = await db(checks).where("failures", ">", 0).select("url").limit(100)
  return {
    write,
    channels,
    url: market().site + "/feeds/products-rs.xml",
    paused: s.paused,
    settings: s.settings,
    revision: s.revision,
    active: s.active,
    updated: s.updated,
    next: s.paused ? null : s.dirty !== s.processed ? new Date() : s.due,
    report: version?.report || null,
    attempt: s.attempt,
    pending: s.pending,
    error: s.error,
    versions: history,
    log: journal,
    retries: retries.map((r) => r.url),
  }
}
export async function published(db: Knex) {
  return (
    await db(state + " as s")
      .join(versions + " as v", "s.active", "v.id")
      .where("s.id", 1)
      .where("v.site", market().site)
      .first("v.xml")
  )?.xml as string | undefined
}
async function enqueue(db: Knex, probes: ReturnType<typeof generate>["probes"]) {
  for (let index = 0; index < probes.length; index += 300) {
    await db(checks)
      .insert(probes.slice(index, index + 300))
      .onConflict("url")
      .merge({ touched: new Date() })
  }
  await db(checks)
    .where("touched", "<", new Date(Date.now() - 86400000))
    .del()
}

// One writer per environment, with a separate counter so catalog changes during a
// run cannot be acknowledged by that run. Public readers never see a partial file.
export async function run(db: Knex, actor: string, cmd?: Command, read = catalog) {
  const result = await db.transaction(async (trx) => {
    const { rows } = await trx.raw("select pg_try_advisory_xact_lock(67195051, 75) as acquired")
    if (!rows[0].acquired) {
      if (cmd) throw new FeedError("Обновление уже выполняется")
      return
    }
    await trx.raw("SET LOCAL statement_timeout = 5000")
    const s = await current(trx).first()
    if (cmd && s.revision !== cmd.revision) throw new FeedError("Настройки уже изменились. Обновите страницу")
    const revision = s.revision + 1
    if (cmd?.action === "settings") {
      if (
        cmd.settings.keyId &&
        !(await trx("api_key")
          .where({ id: cmd.settings.keyId, type: "publishable" })
          .whereNull("deleted_at")
          .whereNull("revoked_at")
          .first("id"))
      )
        throw new FeedError("Этот ключ недоступен")
      await current(trx).update({ revision, settings: cmd.settings, due: new Date() })
      await log(
        trx,
        actor,
        "Настройки",
        "Интервал " +
          cmd.settings.minutes +
          " мин · Ключ " +
          (cmd.settings.keyId || "авто") +
          " · Исключено моделей " +
          cmd.settings.excludedProducts.length +
          " · Категорий " +
          cmd.settings.excludedCategories.length +
          " · Сопоставлений " +
          Object.keys(cmd.settings.googleCategories).length,
      )
      return
    }
    if (cmd?.action === "restore") {
      const version = await trx(versions).where({ id: cmd.version, site: market().site }).first()
      if (!version) throw new FeedError("Версия уже недоступна")
      await current(trx).update({
        revision,
        paused: true,
        active: version.id,
        updated: version.created,
        error: null,
        pending: 0,
        attempt: null,
      })
      await log(trx, actor, "Восстановление", "Версия №" + version.id + " · Автообновление приостановлено")
      return
    }
    if (cmd?.action === "pause" || cmd?.action === "resume") {
      const paused = cmd.action === "pause"
      await current(trx).update({ revision, paused, due: new Date() })
      await log(trx, actor, paused ? "Пауза" : "Возобновление", "Автоматическое обновление")
      return
    }
    if (!cmd && (s.paused || (s.dirty === s.processed && +s.due > Date.now()))) return
    const previous = s.active ? await trx(versions).where({ id: s.active, site: market().site }).first() : null
    const validate = cmd?.action === "validate"
    const base = { processed: s.dirty, due: new Date(Date.now() + 30000) }
    let candidate: ReturnType<typeof generate> | undefined
    try {
      // Run catalog SQL inside a savepoint. A failed read must not prevent logging.
      const data = await trx.transaction((t) => read(t, s.settings.keyId))
      if (!data.products.length) throw new FeedError("Источник вернул пустой каталог")
      const evidence = await trx(checks).whereNotNull("evidence").select("url", "evidence")
      candidate = generate(
        data,
        settings.parse(s.settings),
        new Map<string, Evidence>(evidence.map((x) => [x.url, x.evidence])),
        previous?.report.rows,
      )
    } catch (error) {
      const reason =
        error instanceof FeedError ? error.message : "Не удалось получить данные каталога или обработать XML"
      const message =
        reason +
        " · " +
        (s.updated
          ? "Возраст снимка " + Math.floor((Date.now() - s.updated) / 1000) + " с"
          : "Нет сохранённого снимка")
      await current(trx).update({ ...base, error: message, attempt: null, pending: 0 })
      await log(trx, actor, validate ? "Ошибка проверки" : "Ошибка генерации", message)
      return message
    }
    const { report, xml, probes, pending } = candidate
    await enqueue(trx, probes)
    if (validate) {
      for (let i = 0; i < probes.length; i += 300)
        await trx(checks)
          .whereIn(
            "url",
            probes.slice(i, i + 300).map((p) => p.url),
          )
          .update({ due: new Date() })
    }
    const summary =
      report.total +
      " SKU · В наличии " +
      report.available +
      " · Нет в наличии " +
      report.soldOut +
      " · Под заказ " +
      report.backorder +
      " · Исключено " +
      report.excluded
    if (pending || !report.total || validate) {
      const error = !pending && !report.total ? "Нет подходящих SKU. Версия сохранена без изменений" : null
      await current(trx).update({ ...(validate ? {} : base), attempt: report, pending, error })
      if (cmd || pending !== s.pending || error !== s.error)
        await log(
          trx,
          actor,
          validate ? "Проверка" : pending ? "Проверка ссылок" : "Ошибка генерации",
          error || summary + " · Ожидают проверки " + (validate ? probes.length : pending),
          report,
        )
      return error
    }
    let active = s.active
    if (previous?.xml !== xml) {
      const [saved] = await trx(versions)
        .insert({ site: market().site, xml, report, total: report.total })
        .returning("id")
      active = saved.id
    } else {
      report.diff = previous.report.diff
      report.warning = previous.report.warning
      await trx(versions).where({ id: active }).update({ report })
    }
    const updated = new Date()
    await current(trx).update({
      active,
      updated,
      attempt: null,
      error: null,
      pending: 0,
      processed: s.dirty,
      due: new Date(+updated + s.settings.minutes * 60000),
    })
    await trx(versions)
      .whereNot({ id: active })
      .whereNotIn("id", trx(versions).select("id").orderBy("id", "desc").limit(10))
      .del()
    await log(
      trx,
      actor,
      "Обновление",
      "№" + active + " · " + summary + (report.warning ? " · " + report.warning : ""),
      report,
    )
  })
  if (result) console.warn("[product-feed]", result)
}

export async function audit(db: Knex, probe = inspect) {
  // A short lease lets a different worker recover a batch after a process exits.
  const batch = await db.transaction(async (trx) => {
    const work = await trx(checks).where("due", "<=", new Date()).orderBy("due").limit(24).forUpdate().skipLocked()
    if (work.length)
      await trx(checks)
        .whereIn(
          "url",
          work.map((w) => w.url),
        )
        .update({ due: new Date(Date.now() + 120000) })
    return work
  })
  let changed = false
  const worker = async () => {
    for (let job = batch.shift(); job; job = batch.shift()) {
      const value = await probe(job)
      const delay = !value
        ? Math.min(30, 2 ** Math.min(job.failures, 5))
        : value.error
          ? 15
          : job.kind === "page"
            ? 60
            : 1440
      await db(checks)
        .where({ url: job.url })
        .update({
          due: new Date(Date.now() + delay * 60000),
          failures: value ? 0 : job.failures + 1,
          ...(value ? { evidence: value } : {}),
        })
      if (value) changed = true
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker))
  if (changed) await invalidate(db)
}
