const { test } = require("node:test")
const assert = require("node:assert/strict")
const { execFileSync } = require("node:child_process")
require("ts-node/register/transpile-only")
const { fixture, settings } = require("../test-support/product-feed.cjs")
const { generate, cents } = require("../src/utils/product-feed/xml")
const { pages } = require("../src/utils/product-feed/catalog")
const { photoUrl, parseCard, inspect } = require("../src/utils/product-feed/probes")
const { appointedAccess } = require("../src/utils/staff-access-policy")
const { POST } = require("../src/api/admin/product-feeds/route")
process.env.MEDUSA_PUBLIC_BACKEND_URL = "https://api.tamir.rs"

test("independent RSS parser resolves namespaces, IDs, Serbian Latin text, escaped URLs, structured content and real options", () => {
  const { data, checked, variants } = fixture()
  variants[1].metadata = { ai_description: true, ai_title: true }
  const { xml, report } = generate(data, settings, checked)
  assert.equal(report.total, 2)
  const items = JSON.parse(
    execFileSync(
      "python3",
      [
        "-c",
        `
import xml.etree.ElementTree as ET, sys, json
root=ET.fromstring(sys.stdin.buffer.read())
assert root.tag=='rss' and root.attrib['version']=='2.0'
ns='{http://base.google.com/ns/1.0}'
assert all(e.text and e.text.strip() for e in root.iter() if len(e)==0)
print(json.dumps([{e.tag.removeprefix(ns):e.text for e in item.iter() if e.tag.startswith(ns)} for item in root.findall('channel/item')]))
`,
      ],
      { input: xml, encoding: "utf8" },
    ),
  )
  assert.deepEqual(
    items.map((i) => i.id),
    ["variant_a", "variant_b"],
  )
  assert.deepEqual(
    items.map((i) => i.item_group_id),
    ["prod_one", "prod_one"],
  )
  assert.equal(items[0].description, "č ć š ž đ & pamuk")
  assert.equal(items[0].image_link, "https://api.tamir.rs/static/zimska.jpg?a=1&b=2")
  assert.equal(items[0].gtin, "012345678905")
  assert.equal(items[0].product_type, "Odeća > Kape")
  assert.equal(items[0].google_product_category, "173")
  assert.equal(items[1].size, "OSFA")
  assert.equal(items[1].digital_source_type, "trained_algorithmic_media")
  assert.equal(items[1].content, items[0].description)
  assert.equal(items[1].description, undefined)
  assert.equal(items[1].title, undefined)
  assert.equal(items[0].identifier_exists, undefined)
})
test("sale dates use actual active price lists, tax-inclusive decimals and stable IDs through stock changes", () => {
  const { data, variants, checked } = fixture()
  const v = variants[0]
  const get = () => generate(data, settings, checked, [], Date.parse("2026-01-05T00:00Z")).report.rows[0]
  assert.equal(cents("1.005"), 101n)
  const regular = get()
  v.inventory_quantity = 0
  v.calculated_price = {
    currency_code: "rsd",
    calculated_amount: 900,
    calculated_amount_with_tax: 1080,
    original_amount: 1200,
    original_amount_with_tax: 1440,
    calculated_price: { price_list_id: "pl" },
  }
  data.campaigns = [
    {
      id: "pl",
      status: "active",
      starts_at: new Date("2026-01-01T00:00Z"),
      ends_at: new Date("2026-01-07T00:00Z"),
    },
  ]
  const sale = get()
  assert.equal(sale.price, "1440.00 RSD")
  assert.equal(sale.sale, "1080.00 RSD")
  assert.match(sale.xml, /2026-01-01T00:00:00.000Z\/2026-01-07T00:00:00.000Z/)
  assert.equal(sale.stock, "out_of_stock")
  for (const date of ["2025-12-01", "2026-01-07"])
    assert.throws(() => generate(data, settings, checked, [], Date.parse(date)), /акции/)
  v.inventory_quantity = 3
  v.calculated_price = { calculated_amount: "1440", currency_code: "rsd" }
  assert.equal(get().stock, "in_stock")
  assert.equal(regular.id, get().id)
  assert.doesNotMatch(get().xml, /sale_price/)
  delete v.inventory_quantity
  assert.throws(get, /остатке/)
})
test("rejects incomplete pages and duplicate variants, checks all pages", async () => {
  const fake = async (offset) => ({ items: [{ id: "id" + offset }], count: 4, offset })
  assert.equal((await pages(fake)).length, 4)
  await assert.rejects(
    pages(async (offset) => ({ ...(await fake(offset)), items: offset ? [] : [{ id: "a" }] })),
    /Неполный/,
  )
  await assert.rejects(
    pages(async (offset) => ({ ...(await fake(offset)), items: [{ id: "a" }] })),
    /уникальность/,
  )
  const { variants, data, checked } = fixture()
  variants.push(variants[0])
  assert.throws(() => generate(data, settings, checked), /ID/)
})
test("no false identifiers, fallback languages, hidden categories, test items or ambiguous photos", () => {
  const { data, product, variants, checked, photo } = fixture()
  const row = () => generate(data, settings, checked).report.rows[0]
  assert.equal(generate(data, { ...settings, excludedCategories: ["cat_a"] }, checked).report.total, 0)
  variants[0].ean = "12345678"
  assert.doesNotMatch(row().xml, /gtin|identifier_exists/)
  delete variants[0].ean
  variants[0].metadata = { identifier_exists: false }
  assert.match(row().xml, /identifier_exists>no/)
  variants[0].metadata.ai_image = true
  assert.match(row().error, /фото/)
  checked.get(photo).trained = true
  assert.ok(row().xml)
  product.description = "Другое описание"
  assert.match(row().error, /сербской/)
  product.description = "Dobro"
  product.status = "draft"
  assert.ok(row().error)
  product.status = "published"
  variants[0].options[1].value = "Plava"
  assert.match(row().error, /фотографии/)
})
test("worker checks final image dimensions, IPTC, soft 404s, URL allowlist and transient errors", async (t) => {
  const { photo, base } = fixture()
  for (const url of [
    "https://api.tamir.rs/admin/users",
    "http://tamir.ua/a",
    "https://example.com/a",
    "https://foo:pass@tamir.ua/a",
  ])
    assert.equal(photoUrl(url), undefined)
  assert.ok(parseCard("<html>Error</html>").error)
  const card =
    '<script type="application/ld+json">' +
    JSON.stringify({
      "@type": "Product",
      offers: [
        { sku: "A", price: 123, priceCurrency: "RSD", url: base, availability: "https://schema.org/InStock" },
      ],
    }) +
    "</script>"
  assert.equal(parseCard(card).offers[0].stock, "InStock")
  assert.ok(parseCard(card + '<div data-chat-variant="other"></div>', "variant_a").error)
  assert.ok(parseCard(card + '<div data-chat-variant="variant_a"></div>', "variant_a").offers)
  const sharp = require("sharp")
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 429 }))
  const probe = { kind: "photo", url: photo }
  assert.equal(await inspect(probe), null)
  fetch.mock.mockImplementation(async () => new Response(null, { status: 404 }))
  assert.match((await inspect(probe)).error, /404/)
  for (const width of [499, 500]) {
    const body = await sharp({ create: { width, height: 600, channels: 3, background: "white" } })
      .withXmp(
        "<x:xmpmeta><Iptc4xmpExt:DigitalSourceType>http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia</Iptc4xmpExt:DigitalSourceType></x:xmpmeta>",
      )
      .jpeg()
      .toBuffer()
    fetch.mock.mockImplementation(async () => new Response(body, { headers: { "content-type": "image/jpeg" } }))
    const result = await inspect(probe)
    if (width < 500) assert.match(result.error, /500/)
    else assert.equal(result.trained, true)
  }
})
test("appointed users have read-only access, including direct POST", async () => {
  const id = "user_tamirgrant_123"
  assert.equal(appointedAccess("GET", "/admin/product-feeds", id), true)
  assert.equal(appointedAccess("POST", "/admin/product-feeds", id), false)
  const res = {
    setHeader() {},
    status(code) {
      this.code = code
      return this
    },
    json() {},
  }
  await POST({ auth_context: { actor_type: "user", actor_id: id } }, res)
  assert.equal(res.code, 403)
})
