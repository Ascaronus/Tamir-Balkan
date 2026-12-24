import { reviewedCopy } from "@/lib/seo/editorial"
import { HomepageBanners } from "@/components/banners/HomepageBanners"
import { homepageBanners } from "@/lib/store/banners"
import { localizedPath } from "@/lib/i18n/paths"
import { notFound, permanentRedirect } from "next/navigation"
import { reviewSummaries } from "@/lib/reviews/server"
import { normalizeCatalogQuery, queryText, type CatalogQuery } from "@/lib/store/search-params"
import { catalogSelection, catalogParams, fetchCatalog } from "@/lib/store/catalog"
import { getRegionByCountry } from "@/lib/store/regions"
import { getStoreProductCategoryById, getStoreProductCategoryByHandle, listStoreProductCategories } from "@/lib/store/categories"
import { categoryHandle, categoryPath, categoryRedirectPath } from "@/lib/store/category-url"
import { listProductsByCountry } from "@/lib/store/products"
import { StoreShell } from "@/components/store/StoreShell"
import { CatalogClient } from "@/components/store/CatalogClient"
import { getTranslations } from "@/lib/i18n/server"
import type { Locale } from "@/lib/i18n/config"
import { categoryIntroParagraphs, categoryJsonLd, categoryMetaDescription } from "@/lib/seo/catalog"

type CatalogRouteParams = { countryCode?: string; categoryHandle?: string }

async function resolveCategory(route: CatalogRouteParams, query: CatalogQuery, locale: Locale) {
  if (route.countryCode && !["rs", "en"].includes(route.countryCode.toLowerCase())) notFound()
  const categoryId = queryText(query.category_id)
  const category = route.categoryHandle
    ? await getStoreProductCategoryByHandle(route.categoryHandle, locale)
    : categoryId ? await getStoreProductCategoryById(categoryId, locale) : null
  if ((route.categoryHandle || categoryId) && !category) notFound()
  if (category?.handle && (route.categoryHandle !== categoryHandle(category, locale) || query.category_id !== undefined)) {
    permanentRedirect(categoryRedirectPath(category, query, locale))
  }
  return category
}

export default async function CatalogPage({ params, searchParams }: {
  params: Promise<CatalogRouteParams>; searchParams: Promise<CatalogQuery>
}) {
  const route = await params
  const query = await searchParams
  const { t, locale } = await getTranslations()
  const category = await resolveCategory(route, query, locale)
  const selection = catalogSelection({ ...query, category_id: category?.id })
  const basePath = category ? categoryPath(category, locale) : localizedPath("/rs/catalog", locale)
  const [region, categories] = await Promise.all([
    getRegionByCountry("rs").catch(() => null),
    listStoreProductCategories(locale).catch(() => []),
  ])
  const initial = region ? await fetchCatalog(selection, region.id, locale).catch(() => null) : null
  // Retired pagination URLs must not remain indexable empty 200 pages.
  // A backend outage is not evidence that a page was removed.
  if (initial && selection.page > 1 && (selection.page - 1) * 24 >= initial.count) notFound()
  const heading = category
    ? reviewedCopy(basePath, category.name, category.description)?.heading || category.name
    : selection.q ? t("sidebar.allProducts") : t("meta.catalogHeading")
  const home = !category && !selection.q && selection.page === 1
  const summaries = initial ? await reviewSummaries(initial.products.map(p => p.id)) : null
  return <StoreShell countryCode="rs" initialCategories={categories} activeCategoryId={selection.category_id} languagePaths={category ? { sr: categoryPath(category, "sr"), en: categoryPath(category, "en") } : {}}><div className="store-container catalog-page">
    {home && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({
      "@context": "https://schema.org", "@type": "WebSite", "@id": siteUrl("/#website"),
      name: "TAMIR", url: siteUrl("/"), inLanguage: ["sr", "en"],
      publisher: { "@type": "Organization", "@id": siteUrl("/#organization"), name: "TAMIR",
        url: siteUrl("/"), logo: siteUrl("/tamir-logo.png") },
    }) }} />}
    {!selection.category_id && !selection.q && <HomepageBanners carousel={await homepageBanners()} locale={locale} />}
    <CatalogClient key={catalogParams(selection).toString() + locale} initial={initial} selection={selection} basePath={basePath} regionId={region?.id ?? ""} summaries={summaries} title={heading} />
    {/* Visible server-rendered category copy: a crawled category page must carry unique on-page text, not only product tiles. */}
    {category && <div className="catalog-seo-intro">{categoryIntroParagraphs(category.description).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>}
    {category && initial?.count ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(categoryJsonLd({
      name: heading,
      description: category.description,
      url: siteUrl(categoryPath(category, locale)),
      locale,
      products: initial.products,
      homeLabel: t("catalog.home"),
    })) }} /> : null}
  </div></StoreShell>
}

import type { Metadata } from "next"
import { siteUrl, languageAlternates, pageRobots, serializeJsonLd } from "@/lib/seo"

export async function generateMetadata({ searchParams, params }: {
  searchParams: Promise<CatalogQuery>; params?: Promise<CatalogRouteParams>
}): Promise<Metadata> {
  const rawQuery = await searchParams
  const query = normalizeCatalogQuery(rawQuery)
  const { locale, t } = await getTranslations()
  const category = await resolveCategory(await params ?? {}, rawQuery, locale)
  const categoryCount = category ? (await listProductsByCountry({ countryCode: "rs", categoryId: category.id, limit: 1, locale })).count : null
  const canonical = new URL(siteUrl(category ? categoryPath(category) : "/rs"))
  const page = Math.max(1, Math.min(100000, Number.parseInt(query.page || "1", 10) || 1))
  if (!category && page > 1) canonical.pathname = "/rs/catalog"
  if (page > 1) canonical.searchParams.set("page", String(page))
  const enCanonical = new URL(siteUrl(category ? categoryPath(category, "en") : localizedPath(canonical.pathname, "en")))
  if (page > 1) enCanonical.searchParams.set("page", String(page))
  const fallback = category
    ? locale === "sr" ? `${category.name} — TAMIR kolekcija. Pogledajte modele, boje, veličine i cene. Dostava širom Srbije.` : `${category.name} — TAMIR collection. Browse styles, colors, sizes and prices. Delivery across Serbia.`
    : t("meta.description")
  const copy = category ? reviewedCopy(categoryPath(category, locale), category.name, category.description) : undefined
  const description = category ? copy?.description || categoryMetaDescription(category, fallback) : fallback
  const baseTitle = category ? (copy?.heading || category.name) + " | TAMIR" : t("meta.catalogTitle")
  const title = page > 1 ? baseTitle + (locale === "sr" ? " – Strana " : " – Page ") + page : baseTitle
  const images = [{ url: siteUrl("/tamir-logo.png"), width: 2048, height: 1613, alt: "TAMIR — Collection for men" }]
  return { title, description,
    openGraph: { type: "website", locale: locale === "sr" ? "sr_RS" : "en_GB", siteName: "TAMIR", title, description, images, url: (locale === "en" ? enCanonical : canonical).href },
    twitter: { card: "summary_large_image", title, description, images },
    alternates: languageAlternates(canonical.pathname + canonical.search, locale, enCanonical.pathname + enCanonical.search),
    // Search results and empty categories have no useful standalone search landing page.
    // This is evaluated against published products on every request, so a populated category becomes indexable automatically.
    robots: await pageRobots(!query.q?.trim() && categoryCount !== 0) }
}
