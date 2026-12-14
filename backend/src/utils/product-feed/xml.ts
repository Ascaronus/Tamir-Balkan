import { XMLBuilder, XMLParser, XMLValidator } from "fast-xml-parser"
import type { Entry, Report, Settings } from "../../shared/product-feed"
import { FeedError, market, type Catalog, type Variant, type Product, type Meta } from "./catalog"
import { photoUrl, type Probe, type Evidence } from "./probes"

const builder = new XMLBuilder({ ignoreAttributes: false, format: true })
const parser = new XMLParser({ parseTagValue: false, isArray: (name) => name === "item" })
const string = (v: unknown) => (typeof v === "string" ? v.trim() : "")
function clean(v: unknown, max: number) {
  const plain = string(v)
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(amp|quot|lt|gt|apos|nbsp|#\d+|#x[\da-f]+);/gi, (_, s: string) => {
      if (s.startsWith("#")) {
        const n = s[1] === "x" ? parseInt(s.slice(2), 16) : Number(s.slice(1))
        return n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : " "
      }
      return ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " } as Record<string, string>)[s] || " "
    })
    .replace(/[^\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
  return Array.from(plain).slice(0, max).join("").trim()
}
function latin(v: unknown, max: number) {
  const s = clean(v, max)
  return /\p{Script=Latin}/u.test(s) && !/[\p{Script=Cyrillic}\p{Script=Han}]/u.test(s) ? s : ""
}
function sr(meta: Meta | undefined, field: string, base: unknown, max: number) {
  return latin(string(meta?.i18n?.sr?.[field]) || base, max)
}
function gtin(value: unknown) {
  const code = string(value)
  if (!/^(?:\d{8}|\d{12,14})$/.test(code) || /^0+$/.test(code)) return false
  return [...code].reverse().reduce((sum, x, i) => sum + Number(x) * (i % 2 ? 3 : 1), 0) % 10 === 0
}
export function cents(value: unknown) {
  const parts = /^(\d{1,14})(?:\.(\d+))?$/.exec(String(value))
  if (!parts) return null
  const frac = (parts[2] || "") + "000"
  return BigInt(parts[1]) * 100n + BigInt(frac.slice(0, 2)) + (frac[2] >= "5" ? 1n : 0n)
}
const money = (v: bigint) => String(v / 100n) + "." + String(v % 100n).padStart(2, "0") + " RSD"
function option(p: Product, v: Variant, names: string[]) {
  return v.options?.find((o) =>
    names.includes(
      (o.option?.title || p.options?.find((a) => a.id === o.option_id)?.title || "").trim().toLowerCase(),
    ),
  )?.value
}
const color = (p: Product, v: Variant) => option(p, v, ["boja", "color", "colour", "боја", "цвет", "колір"])
const validId = (s: string) => /^[\w-]{1,50}$/.test(s)
function textField(item: Record<string, unknown>, key: string, value: string, ai: unknown) {
  if (ai === true)
    item["g:structured_" + key] = { "g:digital_source_type": "trained_algorithmic_media", "g:content": value }
  else item["g:" + key] = value
}
export function generate(
  data: Catalog,
  settings: Settings,
  checked: Map<string, Evidence>,
  old: Entry[] = [],
  now = Date.now(),
) {
  const { site } = market()
  const probes = new Map<string, Probe>()
  const missing = new Set<string>()
  function check(url: string, kind: Probe["kind"]) {
    probes.set(url, { url, kind })
    return checked.get(url)
  }
  const rows: Entry[] = []
  const items: Record<string, unknown>[] = []
  const categories: Record<string, string> = {}
  const cats = new Map(data.categories.map((c) => [c.id, c]))
  for (const cat of data.categories) {
    const names: string[] = []
    let current: typeof cat | undefined = cat
    const visited = new Set<string>()
    while (current) {
      if (visited.has(current.id)) throw new FeedError("Цикл в дереве категорий")
      visited.add(current.id)
      const name = sr(current.metadata, "name", current.name, 200)
      if (!name) {
        names.length = 0
        break
      }
      names.unshift(name)
      current = cats.get(current.parent_category_id || "")
    }
    categories[cat.id] = names.join(" > ")
  }
  const seen = new Set<string>()
  const campaigns = new Map(data.campaigns.map((c) => [c.id, c]))
  for (const p of data.products) {
    if (!p.status || !Array.isArray(p.variants)) throw new FeedError("Неполные данные карточки")
    const multi = p.variants.length > 1
    const colors = new Set(p.variants.map((v) => color(p, v)))
    const categoryIds = (p.categories || []).map((c) => c.id)
    const category = categoryIds
      .filter((id) => categories[id])
      .sort((a, b) => categories[b].split(" > ").length - categories[a].split(" > ").length)[0]
    for (const v of p.variants) {
      if (!v.id || seen.has(v.id)) throw new FeedError("Дублирующийся или пустой ID варианта")
      seen.add(v.id)
      const meta = { ...p.metadata, ...v.metadata }
      const name = sr(p.metadata, "title", p.title, 150)
      const description = sr(p.metadata, "description", p.description, 5000)
      const link = site + "/rs/products/" + encodeURIComponent(p.handle) + "?v_id=" + encodeURIComponent(v.id)
      const row: Entry = { id: v.id, product: p.id, name: name || p.id, sku: v.sku || v.id, link, warnings: [] }
      rows.push(row)
      if (
        p.status !== "published" ||
        p.is_giftcard ||
        meta.is_test === true ||
        meta.test === true ||
        p.metadata?.feed_exclude === true ||
        meta.feed_exclude === true ||
        /(^|[\s_-])(test|demo|qa|e2e|fixture)([\s_-]|$)/i.test([p.title, p.handle, v.sku].join(" "))
      ) {
        row.error = "Скрытая, тестовая или исключённая карточка"
        continue
      }
      if (
        settings.excludedProducts.includes(p.id) ||
        categoryIds.some((id) => settings.excludedCategories.includes(id))
      ) {
        row.error = "Исключено в настройках"
        continue
      }
      if (!validId(v.id) || !validId(p.id) || !p.handle || /[/?#]|^\.{1,2}$/.test(p.handle)) {
        row.error = "Недопустимый ID или адрес"
        continue
      }
      if (!name || !description || /\b(?:RSD|dostava|akcija|popust)\b|\d+\s*%/i.test(name)) {
        row.error = "Проверьте название и описание на сербской латинице"
        continue
      }
      const price = v.calculated_price
      const amount = cents(price?.calculated_amount_with_tax ?? price?.calculated_amount)
      if (price?.currency_code !== "rsd" || !amount || !cents(price.calculated_amount)) {
        row.error = "Нет положительной цены в RSD"
        continue
      }
      if (v.manage_inventory !== false && !v.allow_backorder && !Number.isFinite(v.inventory_quantity))
        throw new FeedError("Нет данных об остатке · " + v.id)
      const original = cents(price.original_amount_with_tax ?? price.original_amount)
      const listId = price.calculated_price?.price_list_id
      const campaign = campaigns.get(listId || "")
      if (
        (listId && !campaign) ||
        (campaign &&
          (campaign.status !== "active" ||
            (campaign.starts_at && +campaign.starts_at > now) ||
            (campaign.ends_at && +campaign.ends_at <= now)))
      )
        throw new FeedError("Цена не соответствует сроку акции · " + v.id)
      const sale = original !== null && original > amount && !!campaign
      row.price = money(sale ? original! : amount)
      row.stock = v.allow_backorder
        ? "backorder"
        : v.manage_inventory === false || v.inventory_quantity! >= 1
          ? "in_stock"
          : "out_of_stock"
      const item: Record<string, unknown> = { "g:id": v.id }
      if (multi) item["g:item_group_id"] = p.id
      if (v.allow_backorder) {
        const date = Date.parse(string(meta.availability_date))
        if (!(date > now)) {
          row.error = "Для предзаказа нужна дата поступления"
          continue
        }
        item["g:availability_date"] = new Date(date).toISOString()
      }
      if (sale) {
        row.sale = money(amount)
        item["g:sale_price"] = row.sale
        if (campaign?.starts_at && campaign.ends_at)
          item["g:sale_price_effective_date"] =
            campaign.starts_at.toISOString() + "/" + campaign.ends_at.toISOString()
      }
      const pictures = [
        ...(v.images || []),
        ...(colors.size > 1 ? [] : [...(p.images || []), { url: p.thumbnail || "" }]),
      ]
      const urls = [
        ...new Set(pictures.map((i) => i.url && photoUrl(i.url)).filter((url): url is string => !!url)),
      ].slice(0, 11)
      if (!urls.length) {
        row.error = "Нет подходящей фотографии варианта"
        continue
      }
      const card = check(link, "page")
      const good = urls.filter((url) => {
        const photo = check(url, "photo")
        if (!photo) return false
        if (photo.error) {
          row.warnings.push(photo.error)
          return false
        }
        if (meta.ai_image === true && !photo.trained) {
          row.warnings.push("Нет IPTC DigitalSourceType")
          return false
        }
        return true
      })
      if (!card) missing.add(link)
      if (!good.length) for (const url of urls) if (!checked.has(url)) missing.add(url)
      if (!card || !good.length) {
        row.error =
          urls.some((u) => missing.has(u)) || !card ? "Ожидает проверки" : "Нет доступных фото от 500 × 500"
        continue
      }
      const canonical = "https://tamir.rs" + new URL(link).pathname
      const offer = card.offers?.find(
        (o) =>
          (o.url === canonical + new URL(link).search || (!multi && o.url === canonical)) &&
          o.sku === (v.sku || undefined),
      )
      if (card.error || !offer) {
        row.error = card.error || "В карточке нет предложения этого SKU"
        continue
      }
      if (
        cents(offer.price) !== amount ||
        offer.currency !== "RSD" ||
        offer.stock !==
          ({ in_stock: "InStock", out_of_stock: "OutOfStock", backorder: "BackOrder" } as Record<string, string>)[
            row.stock
          ]
      )
        row.warnings.push("Цена или остаток отличаются от последней проверки JSON-LD")
      row.image = good[0]
      textField(item, "title", name, meta.ai_title)
      textField(item, "description", description, meta.ai_description)
      const brand = [p.metadata?.brand, p.metadata?.rozetka_vendor].map(string).find((x) => x && x.length <= 100)
      Object.assign(item, {
        "g:link": link,
        "g:image_link": row.image,
        "g:price": row.price,
        "g:availability": row.stock,
        "g:condition": "new",
        "g:brand": clean(brand, 100) || "TAMIR",
      })
      if (good.length > 1) item["g:additional_image_link"] = good.slice(1)
      const codes = [v.ean, v.upc, v.barcode, v.metadata?.gtin, !multi && p.metadata?.gtin]
        .map(string)
        .filter(Boolean)
      const code = codes.find(gtin)
      if (code) item["g:gtin"] = code
      else if (codes.length) row.warnings.push("Некорректный GTIN")
      const mpn = clean(v.metadata?.mpn || (!multi && p.metadata?.mpn), 70)
      if (mpn) item["g:mpn"] = mpn
      if (!codes.length && !mpn && meta.identifier_exists === false) item["g:identifier_exists"] = "no"
      const size = clean(option(p, v, ["veličina", "velicina", "size", "размер", "розмір"]), 100)
      const attributes: Record<string, string | undefined> = {
        size: /^(?:jedna veličina|one size)$/i.test(size)
          ? "OSFA"
          : size && !/\p{Script=Cyrillic}/u.test(size)
            ? size
            : "",
        color: latin(color(p, v) || meta.color, 100),
        material: sr(p.metadata, "material", meta.material || p.material, 200),
        product_type: category && categories[category],
        google_product_category: category && settings.googleCategories[category],
      }
      for (const [key, value] of Object.entries(attributes)) if (value) item["g:" + key] = value
      for (const [key, values] of Object.entries({
        gender: ["male", "female", "unisex"],
        age_group: ["adult", "kids", "toddler", "infant", "newborn"],
        size_system: ["EU"],
      }))
        if (values.includes(string(meta[key]))) item["g:" + key] = string(meta[key])
      const shipping = cents(meta.feed_shipping_rsd)
      if (meta.feed_shipping_approved === true && shipping !== null)
        item["g:shipping"] = { "g:country": "RS", "g:price": money(shipping) }
      row.xml = builder.build({ item })
      items.push(item)
    }
  }
  const exported = rows.filter((r) => r.xml)
  const previous = new Map(old.filter((r) => r.xml).map((r) => [r.id, r.xml]))
  const ids = new Set(exported.map((r) => r.id))
  const report: Report = {
    rows,
    categories,
    models: new Set(exported.map((r) => r.product)).size,
    total: items.length,
    available: exported.filter((r) => r.stock === "in_stock").length,
    soldOut: exported.filter((r) => r.stock === "out_of_stock").length,
    backorder: exported.filter((r) => r.stock === "backorder").length,
    excluded: rows.length - items.length,
    diff: {
      added: exported.filter((r) => !previous.has(r.id)).map((r) => r.id),
      removed: [...previous.keys()].filter((id) => !ids.has(id)),
      changed: exported.filter((r) => previous.has(r.id) && previous.get(r.id) !== r.xml).map((r) => r.id),
    },
  }
  if (items.length < previous.size * 0.75)
    report.warning = "Количество SKU снизилось с " + previous.size + " до " + items.length
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    builder.build({
      rss: {
        "@_version": "2.0",
        "@_xmlns:g": "http://base.google.com/ns/1.0",
        channel: {
          title: "TAMIR Srbija",
          link: site + "/rs",
          description: "Katalog proizvoda TAMIR za Srbiju",
          item: items,
        },
      },
    })
  if (XMLValidator.validate(xml) !== true) throw new FeedError("Ошибка сериализации XML")
  const parsed = parser.parse(xml).rss.channel.item || []
  if (
    parsed.length !== items.length ||
    parsed.some((it: Record<string, string>, i: number) => it["g:id"] !== exported[i].id)
  )
    throw new FeedError("Ошибка проверки полноты XML")
  return { report, xml, probes: [...probes.values()], pending: missing.size }
}
