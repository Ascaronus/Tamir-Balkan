"use client"

import { useTranslations } from "@/components/i18n/LocaleProvider"
import { StoreShell } from "@/components/store/StoreShell"

export default function StoreError({ retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations()
  return <StoreShell>
    <div className="mx-auto max-w-xl p-10">
      <p role="alert">{t("common.loadFailed")}</p>
      <button type="button" onClick={retry} className="button-primary mt-4">{t("common.retry")}</button>
    </div>
  </StoreShell>
}
