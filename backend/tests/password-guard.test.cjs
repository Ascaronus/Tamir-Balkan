const { test } = require("node:test")
const assert = require("node:assert/strict")
const { createHash } = require("node:crypto")

// Стендовый password-guard без БД и сети. process.env выставляется ДО require: guard.ts
// читает окружение в момент вызова функций, а сам модуль кэшируетсяrequire'ом.
process.env.GUARD_PASSWORD_SHA256 = "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92"
process.env.GUARD_COOKIE_SECRET = "test-cookie-secret-0123456789abcdef0123456789"
process.env.GUARD_ALLOW_CIDRS = "1.2.3.4"
process.env.GUARD_SERVICE_TOKEN = "test-service-token-0123456789abcdef"

require("ts-node/register/transpile-only")
const guard = require("../src/api/guard")

const SHA_123456 = "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92"

function fakeRes() {
  return {
    statusCode: 200,
    _headers: {},
    _json: null,
    _ended: null,
    status(code) { this.statusCode = code; return this },
    json(body) { this._json = body; return this },
    setHeader(name, value) { this._headers[name] = value },
    getHeader(name) { return this._headers[name] },
    end(body) { this._ended = body === undefined ? null : body; return this },
  }
}

function fakeReq({ method = "GET", path = "/", originalUrl, headers = {}, peer = "127.0.0.1", body, chunks } = {}) {
  const req = {
    method,
    path,
    headers,
    socket: { remoteAddress: peer },
    scope: { resolve() { return { warn() {} } } },
  }
  // Medusa вызывает глобальный middleware до роутера: у реального запроса путь в
  // `originalUrl`, а `path` пустой/служебный. Фейк умеет оба варианта.
  if (originalUrl !== undefined) req.originalUrl = originalUrl
  if (body !== undefined) req.body = body
  if (chunks) req[Symbol.asyncIterator] = async function* () { yield* chunks }
  return req
}

async function runGuard(req, res) {
  let nextCalls = 0
  let settled = false
  const sendJson = res.json
  const sendEnd = res.end
  res.json = function (body) { settled = true; return sendJson.call(this, body) }
  res.end = function (body) { settled = true; return sendEnd.call(this, body) }
  await guard.passwordGuard(req, res, () => { nextCalls += 1 })
  // handleGuardLogin читает тело асинхронно: дожидаемся ответа (без сети это только микрозадачи).
  for (let tick = 0; tick < 100 && !settled && nextCalls === 0; tick++) await Promise.resolve()
  return nextCalls
}

test("guard выключен без GUARD_PASSWORD_SHA256: middleware прозрачен даже для чужого IP", async () => {
  const saved = process.env.GUARD_PASSWORD_SHA256
  delete process.env.GUARD_PASSWORD_SHA256
  try {
    assert.equal(guard.guardEnabled(), false)
    const req = fakeReq({ path: "/admin/users", peer: "203.0.113.9", headers: { accept: "application/json" } })
    assert.equal(await runGuard(req, fakeRes()), 1)
  } finally { process.env.GUARD_PASSWORD_SHA256 = saved }
})

test("guard выключен при невалидном hex (заглавные буквы, короткая строка)", () => {
  const saved = process.env.GUARD_PASSWORD_SHA256
  for (const bad of ["D969EEF6ECAD3C29A3A629280E686CF0C3F5D5A86AFF3CA12020C923ADC6C92", "abc123"]) {
    process.env.GUARD_PASSWORD_SHA256 = bad
    assert.equal(guard.guardEnabled(), false, `значение ${bad} не должно активировать guard`)
  }
  process.env.GUARD_PASSWORD_SHA256 = saved
})

test("tailscale-подсеть 100.64.0.0/10: границы диапазона", () => {
  assert.equal(guard.isTailscaleIp("100.64.5.9"), true)
  assert.equal(guard.isTailscaleIp("100.127.0.1"), true)
  assert.equal(guard.isTailscaleIp("100.128.0.1"), false)
  assert.equal(guard.isTailscaleIp("10.0.0.1"), false)
  assert.equal(guard.isTailscaleIp(null), false)
})

test("ipInCidrList: IPv4 CIDR и одиночный адрес, битые записи игнорируются", () => {
  assert.equal(guard.ipInCidrList("10.10.2.5", ["10.10.0.0/16"]), true)
  assert.equal(guard.ipInCidrList("10.11.0.1", ["10.10.0.0/16"]), false)
  assert.equal(guard.ipInCidrList("1.2.3.4", ["1.2.3.4"]), true)
  assert.equal(guard.ipInCidrList("8.8.8.8", ["1.2.3.0/24"]), false)
  assert.equal(guard.ipInCidrList("8.8.8.8", ["not-a-cidr", "1.2.3.0/33", ""]), false)
  assert.equal(guard.ipInCidrList("8.8.8.8", ["8.8.0.0/16", "junk"]), true)
})

test("GUARD_ALLOW_CIDRS из env дополняет исключение Tailscale", async () => {
  const req = fakeReq({ path: "/admin/users", peer: "127.0.0.1", headers: { "cf-connecting-ip": "1.2.3.4", accept: "application/json" } })
  assert.equal(await runGuard(req, fakeRes()), 1)
})

test("токен cookie: выпуск/проверка, истёкший и подменённый не проходят", () => {
  const secret = "test-cookie-secret-0123456789abcdef0123456789"
  const token = guard.makeGuardToken(secret)
  assert.equal(guard.verifyGuardToken(secret, token), true)
  assert.equal(guard.verifyGuardToken(secret, guard.makeGuardToken(secret, -1000)), false)
  const dot = token.indexOf(".")
  const tampered = token.slice(0, dot) + "." + (token.slice(dot + 1)[0] === "0" ? "1" : "0") + token.slice(dot + 2)
  assert.equal(guard.verifyGuardToken(secret, tampered), false)
  assert.equal(guard.verifyGuardToken("другой-секрет-0123456789abcdef0123456789", token), false)
  assert.equal(guard.verifyGuardToken(secret, "malformed"), false)
})

test("parseCookieValue: нужная кука из заголовка, кавычки снимаются", () => {
  const header = "other=1; tamir_guard=42.abc; sid=x"
  assert.equal(guard.parseCookieValue(header, "tamir_guard"), "42.abc")
  assert.equal(guard.parseCookieValue('sid="q w"', "sid"), "q w")
  assert.equal(guard.parseCookieValue(header, "absent"), null)
  assert.equal(guard.parseCookieValue(undefined, "tamir_guard"), null)
})

test("loopback-пир проходит всегда (health-check'и cloudflared и деплоя)", async () => {
  const req = fakeReq({ path: "/admin/users", peer: "127.0.0.1", headers: { accept: "application/json" } })
  assert.equal(await runGuard(req, fakeRes()), 1)
})

test("tailscale через cf-connecting-ip при loopback-пире проходит", async () => {
  const req = fakeReq({ path: "/admin/users", peer: "127.0.0.1", headers: { "cf-connecting-ip": "100.64.1.1", accept: "application/json" } })
  assert.equal(await runGuard(req, fakeRes()), 1)
})

test("публичный пир: заголовкам не верим, берём пир", () => {
  const req = fakeReq({ path: "/x", peer: "203.0.113.7", headers: { "cf-connecting-ip": "100.64.1.1" } })
  assert.equal(guard.clientIpForGuard(req), "203.0.113.7")
})

test("путь берём из originalUrl: path сломан, но /guard/check работает", async () => {
  // Так ведёт себя реальный запрос в Medusa: глобальный middleware вызван до
  // роутера, поэтому path служебный, а настоящий URL лежит в originalUrl.
  const req = fakeReq({
    path: "/", originalUrl: "/guard/check", peer: "127.0.0.1",
    headers: { "cf-connecting-ip": "8.8.8.8", accept: "application/json" },
  })
  const res = fakeRes()
  assert.equal(await runGuard(req, res), 0)
  assert.equal(res.statusCode, 200)
  assert.deepEqual(res._json, { enabled: true, allowed: false })
})

test("originalUrl: query отбрасывается, /health и статика пропускаются", async () => {
  for (const originalUrl of ["/health?probe=1", "/assets/admin.js", "/favicon.ico"]) {
    const req = fakeReq({ path: "/", originalUrl, peer: "127.0.0.1", headers: { "cf-connecting-ip": "8.8.8.8", accept: "application/json" } })
    assert.equal(await runGuard(req, fakeRes()), 1, `${originalUrl} должен проходить без gate`)
  }
})

test("originalUrl: публичный /store/products без cookie -> 401", async () => {
  const req = fakeReq({ path: "/", originalUrl: "/store/products?limit=2", peer: "127.0.0.1", headers: { "cf-connecting-ip": "8.8.8.8", accept: "application/json" } })
  const res = fakeRes()
  assert.equal(await runGuard(req, res), 0)
  assert.equal(res.statusCode, 401)
  assert.deepEqual(res._json, { code: "GUARD_PASSWORD_REQUIRED" })
})

test("служебный токен витрины проходит без cookie и с публичного IP", async () => {
  const req = fakeReq({
    path: "/", originalUrl: "/store/products", peer: "127.0.0.1",
    headers: { "cf-connecting-ip": "109.245.65.212", accept: "application/json", "x-tamir-guard": "test-service-token-0123456789abcdef" },
  })
  assert.equal(await runGuard(req, fakeRes()), 1)
})

test("неверный или отсутствующий служебный токен обхода не даёт", async () => {
  for (const header of ["x-tamir-guard", "x-tamir-guard-x"]) {
    const headers = { "cf-connecting-ip": "109.245.65.212", accept: "application/json" }
    if (header === "x-tamir-guard") headers[header] = "wrong-token"
    const req = fakeReq({ path: "/", originalUrl: "/store/products", peer: "127.0.0.1", headers })
    const res = fakeRes()
    assert.equal(await runGuard(req, res), 0)
    assert.equal(res.statusCode, 401, header)
  }
})

test("браузер без cookie: GET text/html получает страницу gate", async () => {
  const req = fakeReq({ path: "/admin/users", peer: "127.0.0.1", headers: { "cf-connecting-ip": "8.8.8.8", accept: "text/html,application/xhtml+xml" } })
  const res = fakeRes()
  assert.equal(await runGuard(req, res), 0)
  assert.equal(res.statusCode, 200)
  assert.match(String(res._headers["Content-Type"]), /text\/html/)
  assert.ok(String(res._ended).includes("Доступ к стенду закрыт"))
  assert.ok(String(res._ended).includes('name="password"'))
})

test("машина без cookie: JSON GET -> 401 GUARD_PASSWORD_REQUIRED", async () => {
  const req = fakeReq({ path: "/admin/users", peer: "127.0.0.1", headers: { "cf-connecting-ip": "8.8.8.8", accept: "application/json" } })
  const res = fakeRes()
  assert.equal(await runGuard(req, res), 0)
  assert.equal(res.statusCode, 401)
  assert.deepEqual(res._json, { code: "GUARD_PASSWORD_REQUIRED" })
})

test("валидная cookie tamir_guard пропускает запрос", async () => {
  const token = guard.makeGuardToken(process.env.GUARD_COOKIE_SECRET)
  const req = fakeReq({ path: "/admin/users", peer: "127.0.0.1", headers: { "cf-connecting-ip": "8.8.8.8", cookie: `tamir_guard=${token}`, accept: "application/json" } })
  assert.equal(await runGuard(req, fakeRes()), 1)
})

test("/health и /assets/x.js открыты при закрытом guard'e с чужого IP", async () => {
  for (const path of ["/health", "/assets/x.js"]) {
    const req = fakeReq({ path, peer: "127.0.0.1", headers: { "cf-connecting-ip": "8.8.8.8", accept: "application/json" } })
    assert.equal(await runGuard(req, fakeRes()), 1, `${path} должен проходить без пароля`)
  }
})

test("/guard/check без cookie: 200 {enabled:true, allowed:false}", async () => {
  const req = fakeReq({ path: "/guard/check", peer: "127.0.0.1", headers: { "cf-connecting-ip": "8.8.8.8", accept: "application/json" } })
  const res = fakeRes()
  assert.equal(await runGuard(req, res), 0)
  assert.equal(res.statusCode, 200)
  assert.deepEqual(res._json, { enabled: true, allowed: false })
})

test("/guard/login: верный пароль (JSON) выдаёт cookie tamir_guard и {ok:true}", async () => {
  guard.resetLoginAttemptsForTest()
  const req = fakeReq({
    method: "POST", path: "/guard/login", peer: "127.0.0.1",
    headers: { "cf-connecting-ip": "203.0.113.5", "content-type": "application/json", accept: "application/json" },
    chunks: [Buffer.from(JSON.stringify({ password: "123456" }))],
  })
  const res = fakeRes()
  assert.equal(await runGuard(req, res), 0)
  assert.equal(res.statusCode, 200)
  assert.deepEqual(res._json, { ok: true })
  const setCookie = String(res._headers["Set-Cookie"])
  assert.ok(setCookie.startsWith(`${guard.GUARD_COOKIE_NAME}=`))
  assert.ok(setCookie.includes("HttpOnly"))
  assert.ok(setCookie.includes("Max-Age=43200"))
  assert.ok(!setCookie.includes("Secure"), "без x-forwarded-proto https флаг Secure не ставим")
})

test("/guard/login: html-форма отдаёт 303 на next из тела", async () => {
  guard.resetLoginAttemptsForTest()
  const body = "password=123456&next=%2Fapp%2Flist"
  const req = fakeReq({
    method: "POST", path: "/guard/login", peer: "127.0.0.1",
    headers: { "cf-connecting-ip": "203.0.113.6", "content-type": "application/x-www-form-urlencoded", accept: "text/html", "x-forwarded-proto": "https" },
    chunks: [Buffer.from(body.slice(0, 12)), Buffer.from(body.slice(12))],
  })
  const res = fakeRes()
  assert.equal(await runGuard(req, res), 0)
  assert.equal(res.statusCode, 303)
  assert.equal(res._headers["Location"], "/app/list")
  assert.ok(String(res._headers["Set-Cookie"]).includes("Secure"))
})

test("/guard/login: неверный пароль -> 401 GUARD_INVALID_PASSWORD", async () => {
  guard.resetLoginAttemptsForTest()
  const req = fakeReq({
    method: "POST", path: "/guard/login", peer: "203.0.113.7",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: { password: "wrong" },
  })
  const res = fakeRes()
  assert.equal(await runGuard(req, res), 0)
  assert.equal(res.statusCode, 401)
  assert.deepEqual(res._json, { code: "GUARD_INVALID_PASSWORD" })
})

test("/guard/login: 6-я попытка за минуту -> 429 GUARD_TOO_MANY_ATTEMPTS", async () => {
  guard.resetLoginAttemptsForTest()
  const peer = "203.0.113.8"
  for (let i = 0; i < 5; i++) {
    const req = fakeReq({
      method: "POST", path: "/guard/login", peer,
      headers: { "content-type": "application/json", accept: "application/json" },
      body: { password: "wrong" },
    })
    const res = fakeRes()
    await runGuard(req, res)
    assert.equal(res.statusCode, 401, `попытка ${i + 1} должна доходить до проверки пароля`)
  }
  const req = fakeReq({
    method: "POST", path: "/guard/login", peer,
    headers: { "content-type": "application/json", accept: "application/json" },
    body: { password: "123456" },
  })
  const res = fakeRes()
  await runGuard(req, res)
  assert.equal(res.statusCode, 429)
  assert.equal(res._json.code, "GUARD_TOO_MANY_ATTEMPTS")
  assert.ok(res._json.retry_after >= 1 && res._json.retry_after <= 60)
  guard.resetLoginAttemptsForTest()
})

test("SHA-256 из fixture совпадает с sha256('123456')", () => {
  assert.equal(createHash("sha256").update("123456", "utf8").digest("hex"), SHA_123456)
})
