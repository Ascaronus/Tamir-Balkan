import { reviewedCopy } from "@/lib/seo/editorial"
import { categoryPath } from "@/lib/store/category-url"
import { getProductDelivery } from "@/lib/store/product-delivery"
import { productPath, productHandle, englishReady } from "@/lib/i18n/paths"
import { Stars, ReviewIcon } from "@/components/reviews/Stars"
import { productReviews } from "@/lib/reviews/server"
import { ProductReviews } from "@/components/reviews/ProductReviews"
import type { Metadata } from "next"
import { cache } from "react"
import { localizedText } from "@/lib/i18n/content"
import { getImagesForVariant } from "@/lib/product-image"
import { productJsonLd } from "@/lib/seo/product"
import { productMetaDescription } from "@/lib/seo/description"
import { siteUrl, serializeJsonLd, languageAlternates, pageRobots } from "@/lib/seo"
import type { Locale } from "@/lib/i18n/config"
import Link from "@/components/i18n/LocalizedLink"
import { notFound } from "next/navigation"
import { sdk } from "@/lib/medusa"
import { listProductsByCountry } from "@/lib/store/products"
import { StoreShell } from "@/components/store/StoreShell"
import { getTranslations } from "@/lib/i18n/server"
import { RelatedProducts } from "@/components/product/RelatedProducts"
import { ProductDetails } from "@/components/product/ProductDetails"

const getProduct = cache(async (handle: string, locale: Locale) => {
  const { products } = await listProductsByCountry({ countryCode: "rs", handle, limit: 1, locale })
  if (products[0]) return productHandle(products[0], locale) === handle ? products[0] : undefined
  const alias = await sdk.client.fetch<{ handle: string }>(`/store/product-redirects/${encodeURIComponent(handle)}`, { cache: "no-store" })
    .catch((error: { status?: number }) => { if (error.status === 404) return null; throw error })
  if (!alias?.handle || alias.handle === handle) return undefined
  // The normal Store query still enforces publication and sales-channel access.
  const product = (await listProductsByCountry({ countryCode: "rs", handle: alias.handle, limit: 1, locale })).products[0]
  // Only the current address for the requested language is a public product URL.
  return product && productHandle(product, locale) === handle ? product : undefined
})

function productCopy(product: NonNullable<Awaited<ReturnType<typeof getProduct>>>, locale: Locale) {
  const name = localizedText(product, "title", product.title, locale)
  const source = localizedText(product, "description", product.description || "", locale)
  const copy = reviewedCopy(productPath(product, locale), name, source)
  return {
    title: copy?.heading || name,
    description: copy?.description || productMetaDescription(source, name, locale),
  }
}

export async function generateMetadata({ params }: {
  params: Promise<{ countryCode: string; handle: string }>
}): Promise<Metadata> {
  const { countryCode, handle } = await params
  if (!["rs", "en"].includes(countryCode.toLowerCase())) notFound()
  const { locale } = await getTranslations()
  const product = await getProduct(handle, locale)
  if (!product) notFound()
  const { title, description } = productCopy(product, locale)
  const url = siteUrl(productPath(product, locale))
  const images = getImagesForVariant(product).map(image => image.url)
  return { title: title + " | TAMIR", description, alternates: englishReady(product) ? languageAlternates(productPath(product, "sr"), locale, productPath(product, "en")) : { canonical: url },
    robots: await pageRobots(locale === "sr" || englishReady(product)),
    openGraph: { title, description, url, images, type: "website", siteName: "TAMIR", locale: locale === "sr" ? "sr_RS" : "en_GB" },
    twitter: { card: "summary_large_image", title, description, images } }
}

export const dynamic = "force-dynamic"
export default async function ProductPage({ params, searchParams }: {
  params: Promise<{ countryCode: string; handle: string }>
  searchParams: Promise<{ v_id?: string }>
}) {
  const { t, locale } = await getTranslations()
  const { countryCode, handle } = await params
  if (!["rs", "en"].includes(countryCode.toLowerCase())) notFound()
  const product = await getProduct(handle, locale)
  if (!product) notFound()
  const url = siteUrl(productPath(product, locale))
  const [reviews, delivery] = await Promise.all([productReviews(product.id), getProductDelivery(product.id)])
  const reviewSummary = reviews ? { count: reviews.count, rating: reviews.rating } : null
  const { title } = productCopy(product, locale)
  const structuredData = productJsonLd(product, locale, url, reviews, delivery)
  const category = product.categories?.[0]
  const crumbs = [
    { name: t("product.home"), href: locale === "sr" ? "/rs" : "/en" },
    ...(category ? [{ name: localizedText(category, "name", category.name, locale), href: categoryPath(category, locale) }] : []),
    { name: title, href: productPath(product, locale) },
  ]
  const breadcrumb = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: crumbs.map(({ name, href }, index) => ({
      "@type": "ListItem", position: index + 1, name, item: siteUrl(href),
    })),
  }
  return <StoreShell countryCode="rs" languagePaths={{ sr: productPath(product, "sr"), en: productPath(product, "en") }}>
    {structuredData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ ...structuredData, name: title }) }} />}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumb) }} />
    <nav aria-label={t("product.catalog")} className="product-breadcrumbs store-container pt-8 text-xs text-[var(--store-text-muted)]">
      {crumbs.slice(0, -1).map(({ name, href }) => <span key={href}><Link href={href}>{name}</Link> / </span>)}
      <span aria-current="page">{title}</span>
    </nav>
    <div className="page-content product-page"><ProductDetails heading={title} key={product.id} product={product} delivery={delivery} ratingSummary={<Link href="#reviews" className="inline-flex flex-wrap items-center gap-2 text-xs">{!reviewSummary && <ReviewIcon />}{reviewSummary ? <><Stars wide rating={reviewSummary.rating} count={reviewSummary.count} emptyLabel={t("reviews.noRatings")} />{reviewSummary.count > 0 && <span>· {t("reviews.count", { n: reviewSummary.count })}</span>}</> : t("reviews.title")}</Link>} initialVariantId={(await searchParams).v_id} /><ProductReviews key={product.id} productId={product.id} initial={reviewSummary} initialReviews={reviews} /><RelatedProducts productId={product.id} /></div>
  </StoreShell>
}
