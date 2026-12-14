import { test } from "node:test"
import assert from "node:assert/strict"
import { load } from "../test-support/component-harness.mjs"

const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Čačak &amp; Niš</title></channel></rss>'
function route(fetch) {
  return load("frontend/src/app/feeds/products-rs.xml/route.ts", {
    "@/lib/auth/session": { proxyBackendUrl: () => "http://localhost:9000" },
    "@/lib/guard-headers": { guardServiceHeaders: () => ({ "x-tamir-guard": "test-only" }) },
  }, { fetch, Response })
}
test("feed URL is independent of guest locale, cookies and query parameters", async () => {
  let options, target
  const { GET } = route(async (url, init) => {
    target = url
    options = init
    return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Set-Cookie": "bad=1" } })
  })
  const answer = await GET(new Request("https://tamir.rs/feeds/products-rs.xml?lang=en", { headers: { Cookie: "store_locale=en", Authorization: "Bearer fake" } }))
  assert.equal(target, "http://localhost:9000/feeds/products-rs")
  assert.deepEqual(options.headers, { "x-tamir-guard": "test-only" })
  assert.equal(options.redirect, "error")
  assert.equal(options.cache, "no-store")
  assert.equal(answer.status, 200)
  assert.equal(answer.headers.get("content-type"), "application/xml; charset=UTF-8")
  assert.equal(answer.headers.get("cache-control"), "no-store")
  assert.equal(answer.headers.get("set-cookie"), null)
  assert.equal(await answer.text(), xml)
})
test("feed never exposes upstream exceptions, error pages, redirects or partial XML", async () => {
  for (const fetch of [
    async () => { throw Error("sensitive") },
    async () => new Response("<html>login</html>"),
    async () => Response.redirect("https://example.invalid"),
    async () => new Response(xml.slice(0,-8), { headers: { "content-type": "application/xml" } }),
    async () => new Response("debug", { status: 500 }),
  ]) {
    const response = await route(fetch).GET()
    assert.equal(response.status, 503)
    assert.equal(await response.text(), "")
  }
})
