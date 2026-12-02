import type { Metadata } from "next"
import Link from "@/components/i18n/LocalizedLink"
import { StoreShell } from "@/components/store/StoreShell"
import { CookieSettingsButton } from "@/components/privacy/CookieConsent"
import { getTranslations } from "@/lib/i18n/server"
import { cookiePolicy } from "@/lib/legal/content"
import { languageAlternates } from "@/lib/seo"

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getTranslations()
  return { title: cookiePolicy[locale].title, description: cookiePolicy[locale].description, alternates: languageAlternates("/cookies", locale) }
}

export default async function CookiesPage() {
  const { locale, t } = await getTranslations()
  const content = cookiePolicy[locale]
  return <StoreShell countryCode="rs">
    <main className="mx-auto max-w-3xl px-5 py-10 text-[var(--store-text)]">
      <h1 className="text-3xl font-semibold">{content.title}</h1>
      {content.sections.map(section => <section key={section.title} className="mt-7"><h2 className="text-xl font-semibold">{section.title}</h2><p className="mt-3 leading-7">{section.text}</p></section>)}
      <div className="mt-8 flex flex-wrap gap-5 text-sm">
        <CookieSettingsButton />
        <Link href="/privacy" className="underline">{t("legal.privacy")}</Link>
        <Link href="/terms" className="underline">{t("legal.terms")}</Link>
        <a href="https://policies.google.com/technologies/partner-sites" className="underline">Google — {t("cookies.policy")}</a>
      </div>
    </main>
  </StoreShell>
}
