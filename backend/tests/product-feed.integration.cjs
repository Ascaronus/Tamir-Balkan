const { test, before, after } = require("node:test")
const assert = require("node:assert/strict")
require("ts-node/register/transpile-only")
const { feedSchema } = require("../src/utils/product-feed/schema")
const { run, published, audit, dashboard, invalidate } = require("../src/utils/product-feed/service")
const { FeedError } = require("../src/utils/product-feed/catalog")
const { GET } = require("../src/api/feeds/products-rs/route")
const { fixture } = require("../test-support/product-feed.cjs")
const schema = "tamir_feed_test_" + process.pid
const connection = process.env.TEST_REVIEWS_DB_URL
if (!connection) throw Error("Isolated TEST_REVIEWS_DB_URL required")
require("../test-support/guard-env.cjs").assertNonProduction(connection, "TEST_REVIEWS_DB_URL")
const db = require("knex")({ client: "pg", connection, searchPath: [schema] })
process.env.MEDUSA_PUBLIC_BACKEND_URL = "https://api.tamir.rs"
before(async () => {
  await db.raw("create schema " + schema)
  await db.raw(feedSchema)
  await db.raw(
    "create table api_key(id text, title text,type text,token text,deleted_at timestamptz,revoked_at timestamptz,created_at timestamptz)",
  )
  await db("api_key").insert([
    { id: "apk_1", title: "Web", type: "publishable", token: "pk_fixture" },
    { id: "apk_2", title: "Admin", type: "secret", token: "private" },
  ])
})
after(async () => {
  try {
    await db.raw("drop schema if exists " + schema + " cascade")
  } finally {
    await db.destroy()
  }
})
async function get() {
  const r = {
    setHeader() {},
    set() {
      return this
    },
    status(n) {
      this.code = n
      return this
    },
    end(xml) {
      this.xml = xml
    },
  }
  await GET({ scope: { resolve: () => db } }, r)
  return r
}
test("cold 503, queued audit, TTL, one writer, last-good fallback, removal, pause, restore, revision and log", async () => {
  const { data, checked, variants } = fixture()
  const read = async () => data
  const update = (cmd, fn = read) => run(db, "user_a", cmd, fn)
  await update(undefined, async () => {
    throw new FeedError("Пустой источник")
  })
  assert.equal((await get()).code, 503)
  await update({ action: "refresh", revision: 1 })
  assert.equal((await dashboard(db, true)).pending, 3)
  await audit(db, async (task) => checked.get(task.url))
  await update()
  const initial = await published(db)
  assert.match(initial, /variant_b/)
  assert.equal((await get()).xml, initial)
  const version = (await dashboard(db, true)).active
  variants[0].inventory_quantity = 0
  await update()
  assert.equal(await published(db), initial)
  await db("tamir_feed_state").update({ due: new Date(0) })
  let finish, started
  const enter = new Promise((r) => (started = r))
  const hold = new Promise((r) => (finish = r))
  let calls = 0
  const slow = async () => {
    calls++
    started()
    await hold
    return data
  }
  const first = update(undefined, slow)
  await enter
  try {
    const readers = await Promise.all(Array.from({ length: 6 }, get))
    for (const r of readers) assert.equal(r.xml, initial)
    await update(undefined, slow)
    assert.equal(calls, 1)
  } finally {
    finish()
    await first
  }
  const zero = await published(db)
  assert.match(zero, /out_of_stock/)
  await invalidate(db)
  await update(undefined, async () => {
    throw new FeedError("Обрыв пагинации")
  })
  assert.equal((await get()).xml, zero)
  assert.match((await dashboard(db, true)).error, /Обрыв пагинации/)
  await invalidate(db)
  await update(undefined, async () => ({ ...data, products: [] }))
  assert.equal(await published(db), zero)
  await invalidate(db)
  delete variants[0].inventory_quantity
  await update()
  assert.equal(await published(db), zero)
  variants[0].inventory_quantity = 7
  variants.pop()
  await invalidate(db)
  await update()
  const reduced = await published(db)
  assert.match(reduced, /variant_a/)
  assert.doesNotMatch(reduced, /variant_b|item_group_id|out_of_stock/)
  const d = await dashboard(db, true)
  assert.match(d.report.warning, /2 до 1/)
  assert.deepEqual(d.report.diff.removed, ["variant_b"])
  await update({ action: "restore", revision: d.revision, version })
  assert.equal(await published(db), initial)
  await invalidate(db)
  await update()
  assert.equal(await published(db), initial)
  await assert.rejects(update({ action: "resume", revision: d.revision }), /изменились/)
  await update({ action: "resume", revision: d.revision + 1 })
  await update()
  assert.equal(await published(db), reduced)
  const last = await dashboard(db, true)
  assert.deepEqual(last.channels, [{ id: "apk_1", title: "Web" }])
  assert.deepEqual((await dashboard(db, false)).channels, [])
  await assert.rejects(
    update({ action: "settings", revision: last.revision, settings: { ...last.settings, keyId: "apk_2" } }),
    /ключ/,
  )
  await update({
    action: "settings",
    revision: last.revision,
    settings: { ...last.settings, keyId: "apk_1", excludedProducts: ["prod_one"] },
  })
  await update()
  const empty = await dashboard(db, true)
  assert.equal(empty.attempt.total, 0)
  assert.equal(empty.log[0].exclusions[0].sku, "KAPA-M")
  assert.equal(await published(db), reduced)
  assert.ok(last.log.some((item) => item.actor === "user_a" && item.action === "Восстановление"))
})
