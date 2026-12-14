import sharp from "sharp"
import { market } from "./catalog"

export type Probe = { url: string; kind: "photo" | "page" }
export type Evidence = {
  error?: string
  width?: number
  height?: number
  trained?: boolean
  offers?: { sku?: string; price: string; stock: string; currency: string; url: string }[]
}
export function photoUrl(raw: string) {
  const { api, site } = market()
  try {
    const u = new URL(raw, api)
    if (["localhost", "127.0.0.1", "0.0.0.0", "[::1]"].includes(u.hostname)) {
      u.protocol = "https:"
      u.host = new URL(api).host
      u.port = ""
    }
    if ([...u.searchParams.keys()].some((key) => /token|secret|signature|credential|password|key|auth/i.test(key)))
      return
    if (
      u.username ||
      u.password ||
      u.hash ||
      u.href.length > 1900 ||
      /placeholder|watermark|banner/i.test(u.pathname)
    )
      return
    if (
      (u.origin === api && u.pathname.startsWith("/static/")) ||
      (u.origin === site && /^\/(?:images|products|design)\//.test(u.pathname)) ||
      ["https://tamir.ua", "https://medusa-public-images.s3.eu-west-1.amazonaws.com"].includes(u.origin)
    )
      return u.href
  } catch {
    return
  }
}

export function parseCard(html: string, selected?: string | null): Evidence {
  // ProductDetails renders the actual selection even if the URL falls back to
  // the first variant. A matching offer elsewhere on the page is insufficient.
  if (selected && html.match(/\bdata-chat-variant=["']([^"']*)["']/)?.[1] !== selected)
    return { error: "Карточка не выбрала указанный вариант" }
  for (const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    let data
    try {
      data = JSON.parse(m[1])
    } catch {
      continue
    }
    if (data?.["@type"] !== "Product" || !Array.isArray(data.offers)) continue
    return {
      offers: data.offers.map((o: Record<string, string>) => ({
        url: o.url,
        sku: o.sku,
        price: String(o.price),
        currency: o.priceCurrency,
        stock: o.availability?.split("/").pop(),
      })),
    }
  }
  return { error: "В карточке нет разметки Product / Offer" }
}

// These guest checks run only in the worker. A transient failure never deletes an item.
export async function inspect({ url, kind }: Probe): Promise<Evidence | null> {
  try {
    if (kind === "photo" ? photoUrl(url) !== url : !url.startsWith(market().site + "/rs/products/"))
      return { error: "Недопустимый адрес" }
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(7000),
      headers: { "accept-language": "sr-RS" },
    })
    if (!response.ok) {
      await response.body?.cancel()
      if ([404, 410, 301, 302, 303, 307, 308].includes(response.status))
        return { error: "HTTP " + response.status }
      return null
    }
    if (!response.body) return null
    const reader = response.body.getReader()
    const chunks: Buffer[] = []
    let length = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      length += value.length
      if (length > (kind === "photo" ? 16 : 5) * 1024 * 1024) {
        await reader.cancel()
        return { error: "Превышен размер файла" }
      }
      chunks.push(Buffer.from(value))
    }
    const buffer = Buffer.concat(chunks)
    if (kind === "page") return parseCard(buffer.toString("utf8"), new URL(url).searchParams.get("v_id"))
    if (!/^image\//i.test(response.headers.get("content-type") || ""))
      return { error: "Ответ не является изображением" }
    const info = await sharp(buffer, { limitInputPixels: 64000000 })
      .metadata()
      .catch(() => null)
    if (!info || !["jpeg", "png", "webp", "gif", "tiff", "avif", "heif"].includes(info.format || ""))
      return { error: "Нечитаемый формат изображения" }
    if (!info.width || !info.height || info.width < 500 || info.height < 500)
      return { error: "Фото " + info.width + " × " + info.height + " меньше 500 × 500" }
    const trained =
      /DigitalSourceType[^>]*[>"]\s*https?:\/\/cv.iptc.org\/newscodes\/digitalsourcetype\/trainedAlgorithmicMedia/i.test(
        info.xmp?.toString() || "",
      )
    return { width: info.width, height: info.height, trained }
  } catch {
    return null
  }
}
