"use client"

import { useEffect, useState } from "react"
import { useLocaleContext } from "@/components/i18n/LocaleProvider"
import { MEDUSA_BACKEND_URL, sdk } from "@/lib/medusa"

export function AdminEntry() {
  const { t, locale } = useLocaleContext()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const abort = new AbortController()
    async function enter() {
      const { mode, code } = await sdk.client.fetch<{ mode: string; code?: string }>("/store/customer-admin-link", {
        method: "POST", cache: "no-store", signal: abort.signal,
      })
      if (abort.signal.aborted) return
      if (mode === "admin" && code) {
        const response = await fetch(new URL("/store/customer-admin-session", MEDUSA_BACKEND_URL), {
          method: "POST", credentials: "include", cache: "no-store", redirect: "error", signal: abort.signal,
          headers: { "content-type": "application/json", "x-publishable-api-key": process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ?? "" },
          body: JSON.stringify({ code }),
        })
        if (!response.ok || (await response.json()).ok !== true) throw new Error("Session unavailable")
      } else if (mode !== "shortcut") throw new Error("Admin access unavailable")
      if (!abort.signal.aborted) window.location.replace(new URL("/app/", MEDUSA_BACKEND_URL).href)
    }
    enter().catch(() => { if (!abort.signal.aborted) setFailed(true) })
    return () => abort.abort()
  }, [])
  return <main className="mx-auto max-w-lg p-6">
    <p role="status">{failed ? t("header.adminEntryError") : t("common.loading")}</p>
    {failed && <a className="underline" href={locale === "en" ? "/en" : "/rs"}>{t("header.homeAria")}</a>}
  </main>
}
