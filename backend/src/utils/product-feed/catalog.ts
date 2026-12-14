import type { Knex } from "knex"

export class FeedError extends Error {}
export type Meta = Record<string, unknown> & { i18n?: { sr?: Record<string, string> } }
type Photo = { url: string }
type Money = number | string | null
export type Variant = {
  id: string
  sku?: string
  metadata?: Meta
  images?: Photo[]
  ean?: string
  upc?: string
  barcode?: string
  options?: { option_id: string; value: string; option?: { title: string } }[]
  manage_inventory: boolean
  allow_backorder: boolean
  inventory_quantity?: number
  calculated_price?: {
    calculated_amount: Money
    calculated_amount_with_tax?: Money
    original_amount?: Money
    original_amount_with_tax?: Money
    currency_code: string
    calculated_price?: { price_list_id?: string }
    is_calculated_price_price_list?: boolean
  }
}
export type Category = { id: string; name: string; parent_category_id?: string; metadata?: Meta }
export type Product = {
  id: string
  handle: string
  status: string
  title: string
  description?: string
  metadata?: Meta
  variants: Variant[]
  images?: Photo[]
  thumbnail?: string
  categories?: Category[]
  options?: { id: string; title: string }[]
  material?: string
  is_giftcard?: boolean
}
export type Campaign = { id: string; starts_at: Date | null; ends_at: Date | null; status: string }
export type Catalog = { products: Product[]; categories: Category[]; campaigns: Campaign[] }

export function market() {
  const api = process.env.MEDUSA_PUBLIC_BACKEND_URL?.replace(/\/$/, "")
  if (api === "https://api.tamir.rs") return { site: "https://tamir.rs", api }
  if (api === "https://test-api.tamir.rs") return { site: "https://test.tamir.rs", api }
  throw new FeedError("Проверьте MEDUSA_PUBLIC_BACKEND_URL для среды TAMIR")
}

// Counting distinct IDs is essential when a product disappears between pages.
export async function pages<T extends { id: string }>(
  read: (offset: number) => Promise<{ items: T[]; count: number; offset: number }>,
) {
  const all: T[] = []
  const seen = new Set<string>()
  let count: number | undefined
  do {
    const page = await read(all.length)
    count ??= page.count
    if (
      !Number.isSafeInteger(count) ||
      count < 0 ||
      page.count !== count ||
      page.offset !== all.length ||
      !Array.isArray(page.items) ||
      (!page.items.length && all.length < count)
    )
      throw new FeedError("Неполный ответ каталога или изменилось число записей")
    for (const item of page.items) {
      if (!item.id || seen.has(item.id) || all.length >= count)
        throw new FeedError("Нарушена уникальность или полнота страниц каталога")
      seen.add(item.id)
      all.push(item)
    }
  } while (all.length < count)
  return all
}

// Same anonymous Store API, tax context, channel and locale as listProductsByCountry.
export async function catalog(db: Knex, keyId?: string): Promise<Catalog> {
  const keys = db("api_key")
    .select("token")
    .where({ type: "publishable" })
    .whereNull("revoked_at")
    .whereNull("deleted_at")
  if (keyId) keys.where({ id: keyId })
  const available = await keys.limit(2)
  if (available.length !== 1 || !available[0].token?.startsWith("pk_"))
    throw new FeedError("Выберите действующий публичный ключ витрины в настройках фида")
  const port = Number(process.env.MEDUSA_BACKEND_PORT || process.env.PORT || 9000)
  const signal = AbortSignal.timeout(20000)
  async function get(path: string, params: Record<string, string>) {
    const response = await fetch(
      "http://127.0.0.1:" + port + "/store/" + path + "?" + new URLSearchParams(params),
      {
        headers: {
          ...(process.env.GUARD_SERVICE_TOKEN ? { "x-tamir-guard": process.env.GUARD_SERVICE_TOKEN } : {}),
          "x-publishable-api-key": available[0].token,
          "x-medusa-locale": "sr-RS",
        },
        redirect: "error",
        signal,
      },
    )
    if (!response.ok) throw new FeedError("Store API /" + path + " · HTTP " + response.status)
    return response.json()
  }
  const list = <T extends { id: string }>(path: string, key: string, params: Record<string, string> = {}) =>
    pages<T>(async (offset) => {
      const page = await get(path, { limit: "100", offset: String(offset), order: "id", ...params })
      return { items: page[key], count: page.count, offset: page.offset }
    })
  const regions = await list<{ id: string; currency_code: string; countries: { iso_2: string }[] }>(
    "regions",
    "regions",
  )
  const matches = regions.filter((r) => r.countries?.some((c) => c.iso_2 === "rs"))
  if (matches.length !== 1 || matches[0].currency_code !== "rsd")
    throw new FeedError("Не найден однозначный регион Сербия / RSD")
  const categories = await list<Category>("product-categories", "product_categories", {
    fields: "id,name,parent_category_id,metadata",
  })
  const products = await list<Product>("products", "products", {
    region_id: matches[0].id,
    country_code: "rs",
    fields:
      "*categories,*images,*options,*options.values,*variants,*variants.options,*variants.options.option,*variants.calculated_price,+variants.inventory_quantity,*variants.images,+metadata,+status,+variants.metadata",
  })
  const ids = products
    .flatMap((p) => p.variants.map((v) => v.calculated_price?.calculated_price?.price_list_id))
    .filter((id): id is string => !!id)
  const campaigns = ids.length
    ? await db("price_list")
        .select("id", "status", "starts_at", "ends_at")
        .whereIn("id", [...new Set(ids)])
        .whereNull("deleted_at")
    : []
  return { products, categories, campaigns }
}
