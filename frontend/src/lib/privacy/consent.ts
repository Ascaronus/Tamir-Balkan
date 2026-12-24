export const CONSENT_COOKIE = "tamir_consent_v1"
export const CONSENT_EVENT = "tamir:cookie-settings"
export const CONSENT_SYNC = "tamir_consent_sync"
export const CONSENT_AGE = 180 * 24 * 60 * 60
export const GA_ID = "G-0L34ZN3ZB6"
const mobileTags = {
  ios: { container: "GTM-TQ48SHDF", stream: "G-ET9XYJ90MD" },
  android: { container: "GTM-MW8MG2BN", stream: "G-B5KJYTSSCQ" },
} as const
export type Consent = "accepted" | "rejected"

export function readConsent(cookie: string): Consent | null {
  const value = cookie.split(";").map(v => v.trim()).find(v => v.startsWith(CONSENT_COOKIE + "="))?.slice(CONSENT_COOKIE.length + 1)
  return value === "accepted" || value === "rejected" ? value : null
}

export function saveConsent(value: Consent): boolean {
  try {
    document.cookie = `${CONSENT_COOKIE}=${value}; Path=/; Max-Age=${CONSENT_AGE}; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`
  } catch { return false }
  try { localStorage.setItem(CONSENT_SYNC, `${value}:${Date.now()}`) } catch { /* Cookie remains authoritative. */ }
  return readConsent(document.cookie) === value
}

export function clearAnalyticsCookies() {
  const host = location.hostname
  const parts = host.split(".")
  const domains = ["", ...parts.map((_, i) => parts.slice(i).join(".")).filter(d => d.includes("."))]
  for (const entry of document.cookie.split(";")) {
    const name = entry.trim().split("=")[0]
    if (!/^(_ga($|_)|_gid$|_gat($|_))/.test(name)) continue
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ""}`
    }
  }
}

type StreamId = typeof GA_ID | (typeof mobileTags)[keyof typeof mobileTags]["stream"]
type AnalyticsWindow = Window & Partial<Record<`ga-disable-${StreamId}`, boolean>> & {
  dataLayer?: unknown[]
  gtag?: (...args: unknown[]) => void
}

function mobilePlatform(): keyof typeof mobileTags | null {
  const { userAgent, platform, maxTouchPoints } = window.navigator
  if (/\bAndroid\b/i.test(userAgent)) return "android"
  // Safari on iPadOS can request the desktop site and identify itself as a Mac.
  if (/\b(iPhone|iPad|iPod)\b/i.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1)) return "ios"
  return null
}

function loadTag(id: string, tag: string) {
  const script = document.createElement("script")
  script.id = id
  script.async = true
  script.src = `https://www.googletagmanager.com/gtm.js?id=${tag}`
  document.head.appendChild(script)
}

// Staging and local builds can share the production bundle and accepted QA cookies.
function isAnalyticsHost(): boolean {
  return location.hostname === "tamir.rs" || location.hostname === "www.tamir.rs"
}

export function startAnalytics(): boolean {
  if (!isAnalyticsHost() || readConsent(document.cookie) !== "accepted") return false
  const w = window as AnalyticsWindow
  if (document.getElementById("tamir-google-tag")) return true
  const platform = mobilePlatform()
  // The main Google tag also routes to both mobile streams. Gate them before either script runs.
  w[`ga-disable-${GA_ID}`] = false
  w[`ga-disable-${mobileTags.ios.stream}`] = platform !== "ios"
  w[`ga-disable-${mobileTags.android.stream}`] = platform !== "android"
  w.dataLayer = w.dataLayer || []
  // Google expects an Arguments object, not an array, for queued commands.
  // eslint-disable-next-line prefer-rest-params -- Google tag queues Arguments objects.
  w.gtag = function () { w.dataLayer!.push(arguments) }
  w.gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" })
  w.gtag("consent", "update", { analytics_storage: "granted" })
  w.gtag("set", { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: CONSENT_AGE })
  w.gtag("js", new Date())
  if (platform) w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" })
  loadTag("tamir-google-tag", GA_ID)
  if (platform) loadTag("tamir-mobile-gtm", mobileTags[platform].container)
  return true
}

export function stopAnalytics() {
  // A subdomain must not expire production cookies scoped to the parent domain.
  if (!isAnalyticsHost()) return
  const w = window as AnalyticsWindow
  w[`ga-disable-${GA_ID}`] = true
  for (const { stream } of Object.values(mobileTags)) w[`ga-disable-${stream}`] = true
  document.getElementById("tamir-google-tag")?.remove()
  document.getElementById("tamir-mobile-gtm")?.remove()
  w.dataLayer = []
  w.gtag = () => {}
  clearAnalyticsCookies()
}
