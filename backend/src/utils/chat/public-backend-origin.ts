/** Staging and production both run with NODE_ENV=production. Use only the configured origin. */
export function publicBackendOrigin(value = process.env.MEDUSA_PUBLIC_BACKEND_URL): string | null {
  if (!value) return null
  try {
    const url = new URL(value)
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password ||
        url.pathname !== '/' || url.search || url.hash) return null
    return url.origin
  } catch {
    return null
  }
}
