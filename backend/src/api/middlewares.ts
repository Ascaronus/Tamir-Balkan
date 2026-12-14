import { checkAdminGrant, recordAdminLogin, recordCredentialAction } from "../utils/staff-activity"
import { chatBodyErrorHandler } from "../utils/chat/http-errors"
import { protectCustomerCart } from "../utils/customer-cart"
import { bannerUploadLimit } from "../utils/banner-media"
import { authenticate, defineMiddlewares, type MedusaRequest, type MedusaResponse, type MedusaNextFunction } from "@medusajs/framework/http"
import { catalogMiddlewares } from "../utils/catalog-http"
import { loginRateLimit } from "../utils/login-rate-limit"
import { passwordGuard } from "./guard"
// New customer accounts must be created by the OTP verification route.
// Blocking both legacy endpoints prevents bypass with an old unregistered JWT.
function verifiedRegistrationRequired(_req: MedusaRequest, res: MedusaResponse, _next: MedusaNextFunction) {
  return res.status(403).json({ code: "EMAIL_VERIFICATION_REQUIRED", message: "EMAIL_VERIFICATION_REQUIRED" })
}
function normalizeShippingOptionName(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  for (const input of [req.body, req.validatedBody]) {
    const option = input as { name?: unknown } | undefined
    if (typeof option?.name !== "string") continue
    option.name = option.name.trim()
    if (!option.name) return res.status(400).json({ type: "invalid_data", message: "Shipping option name must not be blank" })
  }
  return next()
}
/** Public production API origins. Any other public host is a non-searchable instance. */
const SEARCHABLE_API_HOSTS = new Set(["api.tamir.rs", "www.api.tamir.rs"])
const NOINDEX_TAG = "noindex, nofollow, noarchive, nosnippet"
/**
 * Behind the local proxy the API also answers requests whose Host is the bind address.
 * Such a request carries no public hostname that a crawler could index, and treating it
 * as searchable keeps the production API working when its proxy forwards $proxy_host.
 */
const LOCAL_BIND_HOST = /^(localhost|127\.\d{1,3}\.\d{1,3}\.\d{1,3}|::1|\[::1\])$/

function requestHostname(req: MedusaRequest): string {
  // Host is the only authoritative origin: Express ignores X-Forwarded-Host when routing,
  // that header is attacker controlled, while cloudflared keeps the public Host header.
  const host = req.headers.host
  const value = Array.isArray(host) ? host[0] : host
  return (value || "").trim().toLowerCase().replace(/:\d+$/, "")
}

/**
 * Staging runs the same code as production and serves the admin UI at /app, so the
 * durable protection is a response header: any public hostname that is not a
 * production API origin gets an unconditional X-Robots-Tag.
 */
function blockSearchEngines(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const hostname = requestHostname(req)
  if (!hostname || (!SEARCHABLE_API_HOSTS.has(hostname) && !LOCAL_BIND_HOST.test(hostname))) {
    res.setHeader("X-Robots-Tag", NOINDEX_TAG)
  }
  return next()
}
export default defineMiddlewares({ errorHandler: chatBodyErrorHandler, routes: [
  // "*" is the global bucket of the Medusa route sorter; a bare "/" matcher is dropped.
  // The password gate runs first: on staging every public request must see the gate
  // before any route handler, and the guard is a no-op without GUARD_PASSWORD_SHA256.
  { matcher: "*", middlewares: [passwordGuard] },
  { matcher: "*", middlewares: [blockSearchEngines] },
  { matcher: "/admin/*", middlewares: [checkAdminGrant] },
  { matcher: "/admin/assigned-admin-badges", methods: ["GET"], middlewares: [authenticate("user", ["session", "bearer"])] },
  { matcher: "/admin/staff-activity/visits", methods: ["POST"], bodyParser: { sizeLimit: "1kb" }, middlewares: [authenticate("user", ["session", "bearer"])] },
  { matcher: "/admin/staff-activity", methods: ["GET"], middlewares: [authenticate("user", ["session", "bearer"])] },
  { matcher: "/auth/*", methods: ["POST"], middlewares: [recordCredentialAction] },
  { matcher: "/auth/user/emailpass", methods: ["POST"], middlewares: [recordAdminLogin] },
  { matcher: "/auth/session", methods: ["POST"], middlewares: [authenticate("*", "bearer", { allowUnregistered: true }), checkAdminGrant] },
  { matcher: "/auth/session", methods: ["DELETE"], middlewares: [authenticate("*", "session"), checkAdminGrant] },
  { matcher: "/auth/token/refresh", methods: ["POST"], middlewares: [authenticate("*", "bearer", { allowUnregistered: true }), checkAdminGrant] },
  { matcher: "/admin/customers/:id/staff-link", methods: ["GET", "POST"], bodyParser: { sizeLimit: "2kb" }, middlewares: [authenticate("user", ["session", "bearer"])] },
  { matcher: "/store/customer-admin-link", methods: ["GET", "POST"], middlewares: [authenticate("customer", ["session", "bearer"])] },
  { matcher: "/store/customer-admin-session", methods: ["POST"], bodyParser: { sizeLimit: "1kb" }, middlewares: [] },
  { matcher: "/store/customer-cart", methods: ["POST"], bodyParser: { sizeLimit: "2kb" }, middlewares: [authenticate("customer", ["bearer", "session"])] },
  { matcher: "/store/carts/*", middlewares: [authenticate("customer", ["bearer", "session"], { allowUnauthenticated: true }), protectCustomerCart] },
  { matcher: "/admin/tamir-chat*", bodyParser: { sizeLimit: "32kb" }, middlewares: [authenticate("user", ["bearer", "session"])] },
  { matcher: "/store/chat/image-message", methods: ["POST"], bodyParser: { sizeLimit: "7mb" }, middlewares: [] },
  { matcher: "/store/chat*", bodyParser: { sizeLimit: "8kb" }, middlewares: [authenticate("customer", ["bearer", "session"], { allowUnauthenticated: true })] },
  { matcher: "/hooks/tamir-chat", bodyParser: { sizeLimit: "32kb" }, middlewares: [] },
  { matcher: "/admin/product-feeds", middlewares: [authenticate("user", ["bearer", "session"])] },
  { matcher: "/admin/homepage-banners*", bodyParser: { sizeLimit: `${Math.ceil(bannerUploadLimit()*4/3)+4096}b` }, middlewares: [authenticate("user", ["bearer", "session"])] },
  { matcher: "/store/wishlist", methods: ["GET", "POST"], bodyParser: { sizeLimit: "2kb" }, middlewares: [authenticate("customer", ["bearer", "session"], { allowUnauthenticated: true })] },
  { matcher: "/store/wishlist/:productId", methods: ["DELETE"], middlewares: [authenticate("customer", ["bearer", "session"], { allowUnauthenticated: true })] },
  { matcher: "/admin/shipping-options", methods: ["POST"], middlewares: [normalizeShippingOptionName] },
  { matcher: "/admin/shipping-options/:id", methods: ["POST"], middlewares: [normalizeShippingOptionName] },
  { matcher: "/admin/products/:id/localized-url", methods: ["GET", "POST"], bodyParser: { sizeLimit: "8kb" }, middlewares: [authenticate("user", ["bearer", "session"])] },
  { matcher: "/admin/products/:id/option-translations/translate", methods: ["POST"], bodyParser: { sizeLimit: "64kb" }, middlewares: [authenticate("user", ["bearer", "session"])] },
  { matcher: "/admin/rozetka*", bodyParser: { sizeLimit: "25mb" }, middlewares: [authenticate("user", ["bearer", "session"])] },
  { matcher: "/store/catalog/products", methods: ["GET"], middlewares: catalogMiddlewares },
  { matcher: "/auth/customer/:provider/register", methods: ["POST"], middlewares: [verifiedRegistrationRequired] },
  { matcher: "/auth/customer/emailpass", methods: ["POST"], middlewares: [loginRateLimit] },
  { matcher: "/store/customers", methods: ["POST"], middlewares: [verifiedRegistrationRequired] },
  { matcher: "/store/reviews", methods: ["POST"], middlewares: [authenticate("customer", ["bearer", "session"])] },
  { matcher: "/store/reviews", methods: ["GET"], middlewares: [authenticate("customer", ["bearer", "session"], { allowUnauthenticated: true })] },
  { matcher: "/store/reviews/:id/vote", methods: ["POST"], middlewares: [authenticate("customer", ["bearer", "session"])] },
  { matcher: "/admin/reviews*", middlewares: [authenticate("user", ["bearer", "session"])] },
] })
