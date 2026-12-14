import { proxyBackendUrl } from "@/lib/auth/session"
import { guardServiceHeaders } from "@/lib/guard-headers"

export const dynamic = "force-dynamic"
export async function GET() {
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
  try {
    const response = await fetch(proxyBackendUrl() + "/feeds/products-rs", {
      headers: guardServiceHeaders(), cache: "no-store", redirect: "error", signal: AbortSignal.timeout(25000),
    })
    if (response.status === 200 && /^application\/xml(?:;|$)/i.test(response.headers.get("content-type") || "")) {
      const xml = await response.text()
      if (xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>') && xml.trimEnd().endsWith("</rss>")) {
        return new Response(xml, { headers: { ...headers, "Content-Type": "application/xml; charset=UTF-8" } })
      }
    }
  } catch { /* Never expose upstream errors or a guard login page. */ }
  return new Response(null, { status: 503, headers: { ...headers, "Retry-After": "30" } })
}
