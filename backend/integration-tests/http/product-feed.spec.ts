import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { ContainerRegistrationKeys, Modules, ProductStatus, PriceListStatus } from "@medusajs/framework/utils"
import {
  createPriceListsWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createShippingProfilesWorkflow,
  createTaxRegionsWorkflow,
} from "@medusajs/medusa/core-flows"
import { feedSchema } from "../../src/utils/product-feed/schema"
import { productUrlSchema } from "../../src/utils/product-urls"
import { audit, dashboard, run } from "../../src/utils/product-feed/service"
import { catalog } from "../../src/utils/product-feed/catalog"

jest.setTimeout(120000)
medusaIntegrationTestRunner({
  inApp: true,
  env: {},
  testSuite: ({ api, getContainer }) => {
    it("exports six Serbian variants at the guest cart price, excluding drafts and other sales channels", async () => {
      const container = getContainer()
      const db = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
      const oldPort = process.env.MEDUSA_BACKEND_PORT
      const oldOrigin = process.env.MEDUSA_PUBLIC_BACKEND_URL
      try {
        await db.raw(feedSchema)
        await db.raw(productUrlSchema)
        process.env.MEDUSA_BACKEND_PORT = new URL(api.defaults.baseURL!).port
        process.env.MEDUSA_PUBLIC_BACKEND_URL = "https://api.tamir.rs"
        const {
          result: [region],
        } = await createRegionsWorkflow(container).run({
          input: {
            regions: [
              {
                name: "Srbija",
                currency_code: "rsd",
                countries: ["rs"],
                payment_providers: ["pp_system_default"],
              },
            ],
          },
        })
        await createTaxRegionsWorkflow(container).run({
          input: [{ country_code: "rs", provider_id: "tp_system" }],
        })
        const {
          result: [profile],
        } = await createShippingProfilesWorkflow(container).run({
          input: { data: [{ name: "default", type: "default" }] },
        })
        const [channel] = await container.resolve(Modules.SALES_CHANNEL).listSalesChannels()
        const other = await container.resolve(Modules.SALES_CHANNEL).createSalesChannels({ name: "Separate shop" })
        const key = await db("api_key").where({ type: "publishable" }).first()
        const headers = { "x-publishable-api-key": key.token, "x-medusa-locale": "sr-RS" }
        const sizes = ["S", "M", "L", "XL", "XXL", "XXXL"]
        const product = {
          title: "Zimska kapa",
          handle: "zimska-kapa",
          description: "Topla kapa za zimu",
          status: ProductStatus.PUBLISHED,
          shipping_profile_id: profile.id,
          sales_channels: [{ id: channel.id }],
          images: [{ url: "https://api.tamir.rs/static/kapa.jpg" }],
          options: [{ title: "Veličina", values: sizes }],
          variants: sizes.map((size, i) => ({
            title: size,
            sku: "KAPA-" + size,
            manage_inventory: false,
            options: { Veličina: size },
            prices: [{ amount: 1490 + i, currency_code: "rsd" }],
          })),
        }
        const {
          result: [created],
        } = await createProductsWorkflow(container).run({
          input: {
            products: [
              product,
              {
                ...product,
                title: "Nacrt",
                handle: "nacrt",
                status: ProductStatus.DRAFT,
                variants: product.variants.map((v) => ({ ...v, sku: "D-" + v.sku })),
              },
              {
                ...product,
                title: "Drugi kanal",
                handle: "drugi",
                sales_channels: [{ id: other.id }],
                variants: product.variants.map((v) => ({ ...v, sku: "O-" + v.sku })),
              },
            ],
          },
        })
        const saleId = created.variants.find((v) => v.sku === "KAPA-S")!.id
        await createPriceListsWorkflow(container).run({
          input: {
            price_lists_data: [
              {
                title: "Decembar",
                description: "Zimska ponuda",
                status: PriceListStatus.ACTIVE,
                starts_at: new Date(Date.now() - 86400000).toISOString(),
                ends_at: new Date(Date.now() + 86400000).toISOString(),
                prices: [{ variant_id: saleId, currency_code: "rsd", amount: 1250 }],
              },
            ],
          },
        })
        const source = await catalog(db)
        expect(source.products.map((p) => p.handle)).toEqual(["zimska-kapa"])
        const variants = source.products[0].variants
        expect(variants).toHaveLength(6)
        const {
          data: { cart },
        } = await api.post(
          "/store/carts?fields=%2Bitems.total,%2Bitems.variant_id",
          { region_id: region.id, items: variants.map((v) => ({ variant_id: v.id, quantity: 1 })) },
          { headers },
        )
        await run(db, "integration", { action: "refresh", revision: 1 })
        const before = await dashboard(db, true)
        expect(before.error).toBeNull()
        expect(before.pending).toBe(7)
        // Only remote HTTP to the shop and the image host is stubbed.
        await audit(db, async (job) =>
          job.kind === "photo"
            ? { width: 800, height: 900 }
            : {
                offers: variants.map((v) => ({
                  url: "https://tamir.rs/rs/products/zimska-kapa?v_id=" + v.id,
                  sku: v.sku,
                  price: String(v.calculated_price?.calculated_amount),
                  currency: "RSD",
                  stock: "InStock",
                })),
              },
        )
        const response = await api.get("/feeds/products-rs")
        expect(response.headers["content-type"]).toMatch(/application\/xml/i)
        const after = await dashboard(db, true)
        expect(after.report.total).toBe(6)
        for (const v of variants) {
          const line = cart.items.find((i: { variant_id: string }) => i.variant_id === v.id)
          const row = after.report.rows.find((r: { id: string }) => r.id === v.id)
          if (v.id === saleId) {
            expect(row.sale).toBe("1250.00 RSD")
            expect(row.price).toBe("1490.00 RSD")
            expect(row.xml).toContain("g:sale_price_effective_date")
          }
          expect(row.sale || row.price).toEqual(Number(line.total).toFixed(2) + " RSD")
          expect(response.data).toContain("<g:id>" + v.id + "</g:id>")
          expect(response.data).toContain("<g:price>" + row.price + "</g:price>")
        }
      } finally {
        if (oldPort === undefined) delete process.env.MEDUSA_BACKEND_PORT
        else process.env.MEDUSA_BACKEND_PORT = oldPort
        if (oldOrigin === undefined) delete process.env.MEDUSA_PUBLIC_BACKEND_URL
        else process.env.MEDUSA_PUBLIC_BACKEND_URL = oldOrigin
      }
    })
  },
})
