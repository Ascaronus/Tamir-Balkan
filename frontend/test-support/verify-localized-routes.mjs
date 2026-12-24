import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

// Static phase (task 5.2): every Serbian storefront page keeps an English twin in the
// route tree, and every English page keeps its Serbian one. Fails before the server starts.
const appRoot = 'src/app'
const pageRoutes = new Set()
function collectPages(dir, segments) {
  for (const entry of readdirSync(join(appRoot, dir), { withFileTypes: true })) {
    if (entry.isDirectory()) {
      // Dynamic segments and API handlers are shared by both locales and have no twin.
      if (entry.name.startsWith('[') || entry.name === 'api') continue
      collectPages(join(dir, entry.name), [...segments, entry.name])
    } else if (/^page\.(tsx|ts|jsx|js)$/.test(entry.name)) {
      pageRoutes.add(`/${segments.join('/')}`)
    }
  }
}
collectPages('', [])
const localeRoots = ['/', '/rs', '/en']
const storefrontPages = [...pageRoutes].filter(path => !localeRoots.includes(path)).sort()
const localizedPairs = []
const missingTwins = []
for (const path of storefrontPages) {
  if (path.startsWith('/en/')) continue
  const english = `/en${path}`
  if (pageRoutes.has(english)) localizedPairs.push([path, english])
  else missingTwins.push(`${path} has no English twin at ${english}`)
}
for (const path of storefrontPages) {
  if (!path.startsWith('/en/')) continue
  const serbian = path.slice('/en'.length) || '/'
  if (!pageRoutes.has(serbian)) missingTwins.push(`${path} has no Serbian twin at ${serbian}`)
}
assert.deepEqual(missingTwins, [], 'localized route tree must stay symmetric')
console.log(`PASS static locale route symmetry: ${localizedPairs.length} pairs`)

function verifyStoreShell(html, path, language) {
  const headers = html.match(/<header class="shop-header">[\s\S]*?<\/header>/g) ?? []
  assert.equal(headers.length, 1, path)
  assert.equal((html.match(/<footer class="store-footer">/g) ?? []).length, 1, path)
  assert.equal((html.match(/<main\b/g) ?? []).length, 1, path)
  const label = language === 'en' ? 'Contact us' : 'Kontaktirajte nas'
  assert.ok(headers[0].includes(`>${label}</span>`), path)
  assert.equal((headers[0].match(/href="tel:\+381638854907"/g) ?? []).length, 1, path)
}

// Real-server regression: locale headers must survive production routing.
const port = 3137
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], { stdio: ['ignore', 'pipe', 'pipe'] })
try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Error('Preview server did not start')), 30000)
    let output = ''
    const observe = chunk => { output += chunk.toString(); if (output.includes('Ready in')) { clearTimeout(timer); resolve() } }
    server.stdout.on('data', observe)
    server.stderr.on('data', observe)
    server.once('exit', code => { clearTimeout(timer); reject(Error(`Preview server exited: ${code}`)) })
  })
  for (const [path, language] of [['/rs/wishlist', 'sr'], ['/en/wishlist', 'en'], ['/en/privacy', 'en'], ['/privacy', 'sr'], ['/en/terms', 'en'], ['/en/cart', 'en'], ['/rs/korpa', 'sr'], ['/rs/nalog', 'sr'], ['/rs/nalog/prijava', 'sr'], ['/rs/nalog/registracija', 'sr'], ['/rs/nalog/zaboravljena-lozinka', 'sr'], ['/rs', 'sr'], ['/en', 'en'], ['/en/account/login', 'en']]) {
    const res = await fetch(`http://127.0.0.1:${port}${path}`, { headers: { 'Accept-Language': language === 'en' ? 'ru-RU' : 'en-US', Cookie: `store_locale=${language === 'en' ? 'sr' : 'en'}` }, redirect: 'manual', signal: AbortSignal.timeout(15000) })
    assert.equal(res.status, 200, path)
    const html = await res.text()
    assert.match(html, new RegExp(`<html[^>]*lang="${language}"`), path)
    verifyStoreShell(html, path, language)
    if (path === '/rs' || path === '/en') {
      assert.equal((html.match(/<h1\b/g) ?? []).length, 1, path)
      assert.match(html, language === 'sr' ? /<h1[^>]*>Muške kape/ : /<h1[^>]*>Men’s hats/, path)
      const schemas = Array.from(html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g), m => JSON.parse(m[1]))
      assert.ok(schemas.some(s => s['@type'] === 'WebSite' && s.publisher?.name === 'TAMIR'), path)
      assert.ok(html.includes(`rel="canonical" href="https://tamir.rs${path}"`), path)
      assert.ok(html.includes('href="/rs/korpa"') || language === 'en', path)
      assert.match(html, /<button[^>]*class="header-action header-account-trigger"[^>]*aria-haspopup="dialog"/, path)
      assert.ok(html.includes(language === 'en' ? '>Sign in</span>' : '>Prijavi se</span>'), path)
    }
    if (path.endsWith('/privacy')) {
      assert.ok(html.includes(`rel="canonical" href="https://tamir.rs${path}"`), path)
      assert.ok(html.includes('hrefLang="en"') || html.includes('hreflang="en"'), path)
    }
    if (/\/(cart|account|korpa|nalog|wishlist)(\/|$)/.test(path)) assert.match(html, /name="robots" content="noindex/, path)
    if (language === 'en') assert.doesNotMatch(html, /<a[^>]*href="\/rs\//, path)
    console.log(`PASS ${path}: ${language}`)
  }
  for (const [serbian, english] of localizedPairs) {
    for (const [path, language] of [[serbian, 'sr'], [english, 'en']]) {
      const res = await fetch(`http://127.0.0.1:${port}${path}`, { headers: { 'Accept-Language': language === 'en' ? 'en-US' : 'ru-RU,en;q=0.8' }, redirect: 'manual', signal: AbortSignal.timeout(15000) })
      assert.equal(res.status, 200, path)
      const html = await res.text()
      assert.match(html, new RegExp(`<html[^>]*lang="${language}"`), path)
      verifyStoreShell(html, path, language)
      if (language === 'en') assert.doesNotMatch(html, /<a[^>]*href="\/rs\//, path)
      if (/\/(cookies|terms|privacy)$/.test(path)) {
        assert.ok(html.includes(`property="og:url" content="https://tamir.rs${path}"`), path)
        assert.ok(html.includes(`rel="canonical" href="https://tamir.rs${path}"`), path)
      }
      console.log(`PASS pair ${path}: ${language}`)
    }
  }
  const missing = await fetch(`http://127.0.0.1:${port}/nonexistent-seo-check/404`, {
    headers: { 'User-Agent': 'Googlebot' }, redirect: 'manual', signal: AbortSignal.timeout(15000),
  })
  assert.equal(missing.status, 404)
  const robots = Array.from((await missing.text()).matchAll(/<meta name="robots" content="([^"]+)"/g), m => m[1])
  assert.ok(robots.some(value => value.includes('noindex')), '404 must be noindex')
  assert.ok(!robots.some(value => /\bindex\b/.test(value)), '404 must not inherit index from the root layout')
  console.log('PASS 404 indexing directives')
  for (const [language, cookie] of [['en-GB', ''], ['ru-RU,en;q=0.8', 'en'], ['ru-RU,en;q=0.8', ''], ['sr-Latn-RS', ''], ['', ''], ['en-US', 'sr'], ['en-US', 'invalid']]) {
    const res = await fetch(`http://127.0.0.1:${port}/?q=hat`, { headers: { 'Accept-Language': language, Cookie: cookie ? `store_locale=${cookie}` : '' }, redirect: 'manual' })
    assert.equal(res.status, 308)
    assert.equal(new URL(res.headers.get('location'), `http://127.0.0.1:${port}`).pathname, '/rs')
    assert.equal(new URL(res.headers.get('location'), `http://127.0.0.1:${port}`).search, '?q=hat')
    assert.match(res.headers.get('cache-control'), /no-store/)
    assert.doesNotMatch(res.headers.get('vary') || '', /Accept-Language|Cookie/i)
  }
  for (const [oldPath, newPath] of [['/rs/cart', '/rs/korpa'], ['/rs/account', '/rs/nalog'], ['/rs/account/login', '/rs/nalog/prijava'], ['/rs/account/register', '/rs/nalog/registracija'], ['/rs/account/forgot-password', '/rs/nalog/zaboravljena-lozinka']]) {
    const res = await fetch(`http://127.0.0.1:${port}${oldPath}?next=checkout`, { redirect: 'manual' })
    assert.equal(res.status, 308, oldPath)
    const target = new URL(res.headers.get('location'), `http://127.0.0.1:${port}`)
    assert.equal(target.pathname, newPath)
    assert.equal(target.search, '?next=checkout')
  }
  const publicEntry = await fetch(`http://127.0.0.1:${port}/?q=hat`, {
    headers: { Host: 'tamir.rs', 'X-Forwarded-Proto': 'https', 'Accept-Language': 'en-US' }, redirect: 'manual',
  })
  assert.equal(publicEntry.status, 308)
  assert.equal(new URL(publicEntry.headers.get('location'), 'https://tamir.rs').href, 'https://tamir.rs/rs?q=hat')
  const stagingEntry = await fetch(`http://127.0.0.1:${port}/?q=hat`, {
    headers: { Host: 'test.tamir.rs', 'X-Forwarded-Proto': 'https', 'Accept-Language': 'en-US', Cookie: 'store_locale=en' }, redirect: 'manual',
  })
  assert.equal(stagingEntry.status, 308)
  assert.equal(new URL(stagingEntry.headers.get('location'), 'https://test.tamir.rs').href, 'https://test.tamir.rs/rs?q=hat')
  assert.match(stagingEntry.headers.get('x-robots-tag'), /noindex/)
  console.log('PASS public redirect behind reverse proxy')
} finally {
  server.kill('SIGTERM')
}
