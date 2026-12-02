import { NextResponse, type NextRequest } from "next/server"
import { localizedPath } from "./lib/i18n/paths"
import { hostBlocksSearchEngines, ROBOTS_NOINDEX_TAG, SEARCHABLE_HOSTS } from "./lib/seo"

const storefrontHosts = new Set([...SEARCHABLE_HOSTS, "test.tamir.rs", "localhost", "127.0.0.1", "[::1]"])
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? ""
const configuredSite = URL.canParse(siteUrl) ? new URL(siteUrl) : null

function redirectOrigin(host: string, protocol: string): URL | null {
  // Host must be a single authority. Parse the port without inheriting Next's internal port.
  if (!host || /[\s/\\?#@,]/.test(host)) return null
  const address = `${protocol}//${host}`
  if (!URL.canParse(address)) return null
  const origin = new URL(address)
  if (storefrontHosts.has(origin.hostname) || origin.host === configuredSite?.host) return origin
  return null
}

export function proxy(request: NextRequest) {
  const { pathname: path, protocol, search } = request.nextUrl
  const publicHost = request.headers.get("host") ?? request.nextUrl.host
  const noindex = hostBlocksSearchEngines(publicHost, protocol)
  let target = path
  if (path === "/") target = "/rs"
  if (path.startsWith("/rs/")) target = localizedPath(path, "sr")

  if (target !== path) {
    const url = redirectOrigin(publicHost, protocol)
    if (!url) {
      return new Response(null, {
        status: 404,
        headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": ROBOTS_NOINDEX_TAG },
      })
    }
    url.pathname = target
    url.search = search
    const response = NextResponse.redirect(url, 308)
    if (path === "/") response.headers.set("Cache-Control", "private, no-store")
    if (noindex) response.headers.set("X-Robots-Tag", ROBOTS_NOINDEX_TAG)
    return response
  }

  const headers = new Headers(request.headers)
  // Never trust a caller-supplied routing header.
  headers.set("x-tamir-locale", path === "/en" || path.startsWith("/en/") ? "en" : "sr")
  const response = NextResponse.next({ request: { headers } })
  if (noindex) response.headers.set("X-Robots-Tag", ROBOTS_NOINDEX_TAG)
  return response
}
export const config = { matcher: ["/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"] }
