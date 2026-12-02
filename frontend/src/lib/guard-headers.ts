/**
 * Служебный обход парольного gate'а бэкенда (`backend/src/api/guard.ts`).
 *
 * Витрина обращается к Medusa не только из браузера: RSC-страницы и `sitemap.ts`
 * идут через SDK напрямую, а `/api/medusa/*`, `/api/chat/*` и `/api/auth/login` —
 * серверным прокси. Ни у одного из этих запросов нет куки `tamir_guard`, поэтому
 * включённый на стенде guard резал их 401-м (витрина оставалась без данных, а
 * `sitemap.xml` падал в 500). Обход — заголовок `x-tamir-guard` с общим токеном.
 *
 * `GUARD_SERVICE_TOKEN` намеренно без префикса `NEXT_PUBLIC_`: Next не инлайнит
 * такие переменные в браузерный бандл, токен остаётся на сервере. В проде
 * переменная не задана (там и gate выключен), заголовок никуда не отправляется.
 */
export const GUARD_SERVICE_HEADER = "x-tamir-guard"

/** Токен читается в каждый вызов: один модуль служит стенду, проду и тестам. */
export function guardServiceToken(): string | null {
  if (typeof window !== "undefined") return null
  const value = (process.env.GUARD_SERVICE_TOKEN || "").trim()
  return value.length >= 16 ? value : null
}

/** Пустой объект, если gate выключен, — заголовков тогда просто нет. */
export function guardServiceHeaders(): Record<string, string> {
  const token = guardServiceToken()
  return token ? { [GUARD_SERVICE_HEADER]: token } : {}
}
