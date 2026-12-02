import { createHash, createHmac, timingSafeEqual } from "node:crypto"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { MedusaRequest, MedusaResponse, MedusaNextFunction } from "@medusajs/framework/http"

// Парольный барьер для стенда. Активируется ТОЛЬКО наличием GUARD_PASSWORD_SHA256,
// поэтому тот же код в проде остаётся полностью прозрачным. nginx на стенде нет:
// cloudflared пишет CF-Connecting-IP/X-Forwarded-For сам, приложения слушают 127.0.0.1,
// поэтому CF-заголовкам доверяем только когда TCP-пир — loopback (тот же принцип,
// что в utils/login-rate-limit.ts).

export const GUARD_COOKIE_NAME = "tamir_guard"
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000
const LOGIN_LIMIT = 5
const LOGIN_WINDOW_MS = 60_000
const loginAttempts = new Map<string, { count: number, resetAt: number }>()

/** Env читается в каждый момент вызова (не кэшируется): стенд, прод и тесты делят один модуль. */
function guardPasswordSha(): string | null {
  const value = (process.env.GUARD_PASSWORD_SHA256 || "").trim()
  return /^[0-9a-f]{64}$/.test(value) ? value : null
}

export function guardEnabled(): boolean {
  return guardPasswordSha() !== null
}

function guardSecret(): string | null {
  const secret = process.env.GUARD_COOKIE_SECRET || process.env.JWT_SECRET || ""
  return secret.length >= 32 ? secret : null
}

function allowCidrs(): string[] {
  return (process.env.GUARD_ALLOW_CIDRS || "").split(",")
}

/**
 * Общий токен для служебных запросов витрины (Next.js: RSC-страницы, sitemap,
 * прокси `/api/medusa/*`). У серверных вызовов нет куки gate, и по IP витрину не
 * отличить от посетителя: её запросы приходят через тот же cloudflared.
 */
function guardServiceToken(): string | null {
  const value = (process.env.GUARD_SERVICE_TOKEN || "").trim()
  return value.length >= 16 ? value : null
}

function isLoopback(value: string): boolean {
  return value === "127.0.0.1" || value === "::1" || value === "::ffff:127.0.0.1"
}

export function clientIpForGuard(req: MedusaRequest): string | null {
  const peer = req.socket?.remoteAddress ?? null
  // Публичный пир — единственный достоверный адрес: заголовками тогда не верим вовсе.
  if (peer && !isLoopback(peer)) return peer
  const cf = req.headers["cf-connecting-ip"]
  const fromCloudflare = (Array.isArray(cf) ? cf[0] : cf || "").trim()
  if (fromCloudflare) return fromCloudflare
  const header = req.headers["x-forwarded-for"]
  const chain = (Array.isArray(header) ? header.join(",") : header || "").split(",")
  // Правый элемент дописал наш cloudflared, поддельная цепочка клиента лежит левее.
  return chain[chain.length - 1]?.trim() || peer
}

/**
 * Medusa навешивает глобальные middlewares до роутера, и `req.path` внутри них
 * не равен URL запроса (на стенде `POST /guard/login` попадал в общую 401-ветку).
 * Достоверный источник — сырой `originalUrl`/`url`; query отбрасываем.
 */
export function requestPathForGuard(req: MedusaRequest): string {
  const raw = req.originalUrl || (req as { url?: unknown }).url || req.path || "/"
  const path = typeof raw === "string" ? raw.split("?")[0] : "/"
  return path.startsWith("/") ? path : `/${path}`
}

/** Tailscale-подсеть 100.64.0.0/10: администраторы проходят без пароля. */
export function isTailscaleIp(ip: string | null | undefined): boolean {
  if (!ip) return false
  return /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.(\d{1,3})\.(\d{1,3})$/.test(ip)
}

function ipv4ToLong(value: string): number | null {
  const parts = value.split(".")
  if (parts.length !== 4) return null
  let result = 0
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null
    const octet = Number(part)
    if (octet > 255) return null
    result = result * 256 + octet
  }
  return result
}

/** IPv4 CIDR без внешних зависимостей; заведомо битые записи просто игнорируем. */
export function ipInCidrList(ip: string | null | undefined, cidrs: string[]): boolean {
  const address = ipv4ToLong((ip || "").trim())
  if (address === null) return false
  for (const record of cidrs) {
    const entry = record.trim()
    if (!entry) continue
    const slash = entry.indexOf("/")
    const base = ipv4ToLong(slash === -1 ? entry : entry.slice(0, slash))
    const bits = slash === -1 ? 32 : Number(entry.slice(slash + 1))
    if (base === null || !Number.isInteger(bits) || bits < 0 || bits > 32) continue
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0
    if ((address & mask) === (base & mask)) return true
  }
  return false
}

export function makeGuardToken(secret: string, ttlMs: number = TOKEN_TTL_MS): string {
  const expiresAt = Date.now() + ttlMs
  const mac = createHmac("sha256", secret).update(String(expiresAt)).digest("hex")
  return `${expiresAt}.${mac}`
}

export function verifyGuardToken(secret: string, token: string | null | undefined): boolean {
  if (!token) return false
  const dot = token.indexOf(".")
  if (dot === -1) return false
  const expiresAt = token.slice(0, dot)
  const mac = token.slice(dot + 1)
  if (!/^\d+$/.test(expiresAt) || !/^[0-9a-f]{64}$/.test(mac)) return false
  if (Number(expiresAt) <= Date.now()) return false
  const expected = createHmac("sha256", secret).update(expiresAt).digest("hex")
  return timingSafeEqual(Buffer.from(mac, "hex"), Buffer.from(expected, "hex"))
}

/** В проекте нет cookie-parser, куки разбираем из заголовка вручную. */
export function parseCookieValue(cookieHeader: string | string[] | null | undefined, name: string): string | null {
  if (!cookieHeader) return null
  const header = Array.isArray(cookieHeader) ? cookieHeader.join(";") : cookieHeader
  for (const part of header.split(";")) {
    const eq = part.indexOf("=")
    if (eq === -1 || part.slice(0, eq).trim() !== name) continue
    const value = part.slice(eq + 1).trim()
    return value.startsWith('"') && value.endsWith('"') ? value.slice(1, -1) : value
  }
  return null
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" } as Record<string, string>
  )[char])
}

/** Единая страница gate: только инлайн CSS, индексирование запрещено, всё пользовательское экранировано. */
export function renderGatePage(nextPath: string, error?: string): string {
  const notice = error ? `<p class="error">${escapeHtml(error)}</p>` : ""
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Доступ к стенду закрыт</title>
<style>
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#e2e8f0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.card{background:#1e293b;padding:32px;border-radius:12px;width:min(360px,90vw);box-shadow:0 12px 32px rgba(0,0,0,.35)}
h1{margin:0 0 8px;font-size:20px}p{margin:0 0 16px;color:#94a3b8;font-size:14px}.error{color:#f87171}
input{width:100%;box-sizing:border-box;padding:10px;margin:0 0 12px;border:1px solid #334155;border-radius:8px;background:#0f172a;color:#e2e8f0;font-size:14px}
button{width:100%;padding:10px;border:0;border-radius:8px;background:#3b82f6;color:#fff;font-size:14px;cursor:pointer}
</style>
</head>
<body><div class="card">
<h1>Доступ к стенду закрыт</h1>
<p>Это закрытое тестовое окружение Tamir.rs. Введите пароль, чтобы продолжить.</p>
${notice}<form method="post" action="/guard/login">
<input type="password" name="password" placeholder="Пароль" autofocus required>
<input type="hidden" name="next" value="${escapeHtml(nextPath)}">
<button type="submit">Войти</button>
</form>
</div></body>
</html>`
}

/** Логи только через Medusa-логгер и только в try/catch: отказ gate не должен падать из-за лога. */
function logGuardIssue(req: MedusaRequest, message: string) {
  try { req.scope.resolve(ContainerRegistrationKeys.LOGGER)?.warn?.(`password guard: ${message}`) } catch { /* логгер недоступен — молча продолжаем */ }
}

/** 5 попыток входа в минуту на IP; ключ чистим при обходе, чтобы Map не рос бесконечно. */
function takeLoginAttempt(ip: string | null): number | null {
  const now = Date.now()
  for (const [key, entry] of loginAttempts) if (entry.resetAt <= now) loginAttempts.delete(key)
  const key = ip || "unknown"
  const entry = loginAttempts.get(key)
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS })
    return null
  }
  entry.count += 1
  return entry.count > LOGIN_LIMIT ? Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) : null
}

export function resetLoginAttemptsForTest() {
  loginAttempts.clear()
}

function header(req: MedusaRequest, name: string): string {
  const value = req.headers[name]
  return Array.isArray(value) ? value.join(",") : value || ""
}

/** Служебный запрос витрины: заголовок с общим токеном (env GUARD_SERVICE_TOKEN). */
function hasServiceAccess(req: MedusaRequest): boolean {
  const expected = guardServiceToken()
  if (!expected) return false
  const given = Buffer.from(header(req, "x-tamir-guard").trim(), "utf8")
  const want = Buffer.from(expected, "utf8")
  if (given.length !== want.length) return false
  return timingSafeEqual(given, want)
}

function wantsHtml(req: MedusaRequest): boolean {
  // Сама gate-форма отправляет urlencoded, поэтому content-type тоже признак браузера.
  return header(req, "accept").includes("text/html") || header(req, "content-type").includes("application/x-www-form-urlencoded")
}

/** Разрешён только путь нашего сайта: gate не должен превращаться в open redirect. */
function safeNextPath(value: unknown): string {
  const path = typeof value === "string" ? value : ""
  if (path.startsWith("/") && path[1] !== "/" && path[1] !== "\\") return path
  return "/"
}

/** Битые % последовательности в форме не должны уронить обработку входа. */
function decodeFormValue(value: string): string {
  try { return decodeURIComponent(value.replace(/\+/g, " ")) } catch { return value }
}

async function readLoginBody(req: MedusaRequest): Promise<{ password: string, next: string }> {
  let password = ""
  let next = ""
  const body = req.body as { password?: unknown, next?: unknown } | undefined
  if (body && typeof body === "object" && typeof body.password === "string") {
    password = body.password
    next = typeof body.next === "string" ? body.next : ""
  } else {
    const chunks: Buffer[] = []
    let size = 0
    try {
      for await (const chunk of req as unknown as AsyncIterable<Buffer | string>) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
        size += buf.length
        if (size > 8192) break
        chunks.push(buf)
      }
    } catch { /* оборванный поток — дальше разберём пустое тело */ }
    const raw = Buffer.concat(chunks).subarray(0, 8192).toString("utf8")
    if (header(req, "content-type").includes("application/json")) {
      try {
        const parsed = JSON.parse(raw) as { password?: unknown, next?: unknown }
        if (parsed && typeof parsed.password === "string") password = parsed.password
        if (parsed && typeof parsed.next === "string") next = parsed.next
      } catch { /* битый JSON = пустой пароль */ }
    } else {
      for (const pair of raw.split("&")) {
        const eq = pair.indexOf("=")
        if (eq === -1) continue
        const key = pair.slice(0, eq)
        if (key !== "password" && key !== "next") continue
        const value = decodeFormValue(pair.slice(eq + 1))
        if (key === "password") password = value
        else next = value
      }
    }
  }
  return { password, next }
}

function sendHtml(res: MedusaResponse, status: number, html: string) {
  res.setHeader("Content-Type", "text/html; charset=utf-8")
  return res.status(status).end(html)
}

function setGuardCookie(req: MedusaRequest, res: MedusaResponse, secret: string) {
  const parts = [`${GUARD_COOKIE_NAME}=${makeGuardToken(secret)}`, "HttpOnly", "Path=/", "SameSite=Lax", "Max-Age=43200"]
  if (header(req, "x-forwarded-proto") === "https") parts.push("Secure")
  res.setHeader("Set-Cookie", parts.join("; "))
}

async function handleGuardLogin(req: MedusaRequest, res: MedusaResponse) {
  const retryAfter = takeLoginAttempt(clientIpForGuard(req))
  if (retryAfter !== null) return res.status(429).json({ code: "GUARD_TOO_MANY_ATTEMPTS", retry_after: retryAfter })
  const body = await readLoginBody(req)
  const expected = guardPasswordSha()
  if (!expected) return failClosed(req, res)
  const actual = createHash("sha256").update(body.password, "utf8").digest("hex")
  // timingSafeEqual бросает на разной длине — хеши SHA-256 всегда равной длины, но проверяемся.
  const ok = /^[0-9a-f]{64}$/.test(expected) && timingSafeEqual(Buffer.from(actual, "hex"), Buffer.from(expected, "hex"))
  if (ok) {
    setGuardCookie(req, res, guardSecret() || "")
    if (wantsHtml(req)) {
      res.setHeader("Location", safeNextPath(body.next))
      return res.status(303).end()
    }
    return res.status(200).json({ ok: true })
  }
  if (wantsHtml(req)) return sendHtml(res, 401, renderGatePage(safeNextPath(body.next), "Неверный пароль"))
  return res.status(401).json({ code: "GUARD_INVALID_PASSWORD" })
}

function failClosed(req: MedusaRequest, res: MedusaResponse) {
  logGuardIssue(req, "GUARD_COOKIE_SECRET or JWT_SECRET of at least 32 characters is required while GUARD_PASSWORD_SHA256 is set")
  return res.status(503).json({ code: "GUARD_MISCONFIGURED" })
}

export function passwordGuard(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  if (!guardEnabled()) return next()
  // Серверные вызовы витрины идут через тот же tunnel и без куки gate — пускаем их по служебному токену.
  if (hasServiceAccess(req)) return next()
  const path = requestPathForGuard(req)
  // Health-check'и cloudflared и деплоя и статика доступны всем: gate не должен ломать мониторинг.
  if (path === "/health" || path.startsWith("/assets/") || path.startsWith("/app/assets/") || path.startsWith("/favicon")) return next()
  const ip = clientIpForGuard(req)
  // Loopback-пир — всегда cloudflared/локальные проверки; Tailscale и GUARD_ALLOW_CIDRS — служебные сети.
  if (isLoopback(ip || "") || isTailscaleIp(ip) || ipInCidrList(ip, allowCidrs())) return next()
  const secret = guardSecret()
  if (!secret) return failClosed(req, res)
  const token = parseCookieValue(req.headers.cookie, GUARD_COOKIE_NAME)
  if (verifyGuardToken(secret, token)) return next()
  if (req.method === "GET" && path === "/guard/check") return res.status(200).json({ enabled: true, allowed: false })
  if (req.method === "POST" && path === "/guard/login") {
    // handleGuardLogin никогда не бросает наружу: ошибка чтения тела = 401-ветка, а не падение сервера.
    void handleGuardLogin(req, res)
    return undefined
  }
  if (req.method === "GET" && header(req, "accept").includes("text/html")) {
    const originalUrl = typeof req.originalUrl === "string" ? req.originalUrl : path
    return sendHtml(res, 200, renderGatePage(safeNextPath(originalUrl)))
  }
  return res.status(401).json({ code: "GUARD_PASSWORD_REQUIRED" })
}
