import type { Metadata } from "next"
import { pageRobots } from "@/lib/seo"
import { CookieConsent } from "@/components/privacy/CookieConsent"
import { Manrope } from "next/font/google"
import { LocaleProvider } from "@/components/i18n/LocaleProvider"
import { StoreProviders } from "@/components/store/StoreProviders"
import { getLocale } from "@/lib/i18n/server"
import { getMessages } from "@/lib/i18n/messages"
import "./globals.css"

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext", "cyrillic"],
})

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const messages = getMessages(locale)
  const robots = await pageRobots()
  return {
    title: messages.meta.title,
    description: messages.meta.description,
    authors: [{ name: "Igor Demin" }],
    openGraph: { type: "website", siteName: "TAMIR", title: messages.meta.title, description: messages.meta.description,
      images: [{ url: "https://tamir.rs/tamir-logo.png", width: 2048, height: 1613, alt: "TAMIR — Collection for men" }] },
    // Public pages are indexable by default. Do not leak index into 404 responses.
    robots: robots.index ? undefined : robots,
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const locale = await getLocale()
  const messages = getMessages(locale)

  return (
    <html
      lang={locale}
      className={`${manrope.variable} h-full antialiased`}
    >

      <body className="min-h-full font-sans">
        <LocaleProvider locale={locale} messages={messages}>
          <StoreProviders>{children}</StoreProviders>
          <CookieConsent />
        </LocaleProvider>
      </body>
    </html>
  )
}
