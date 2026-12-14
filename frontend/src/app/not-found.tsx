import Link from "@/components/i18n/LocalizedLink"
import { StoreShell } from "@/components/store/StoreShell"
import { getTranslations } from "@/lib/i18n/server"

export default async function NotFound() {
  const { t } = await getTranslations()
  return <StoreShell>
    <div className="page-content commerce-page">
      <h1 className="commerce-title">404 · {t("common.pageNotFound")}</h1>
      <Link href="/" className="button-primary mt-4">{t("catalog.backHome")}</Link>
    </div>
  </StoreShell>
}
