const photo = "https://api.tamir.rs/static/zimska.jpg?a=1&b=2"
const variant = (id, size) => ({
  id,
  sku: "KAPA-" + size,
  ean: "012345678905",
  options: [
    { option: { title: "Veličina" }, value: size },
    { option: { title: "Boja" }, value: "Crna" },
  ],
  manage_inventory: true,
  allow_backorder: false,
  inventory_quantity: 5,
  calculated_price: { calculated_amount: 1490, calculated_amount_with_tax: "1490.00", currency_code: "rsd" },
})
const settings = { minutes: 5, excludedProducts: [], excludedCategories: [], googleCategories: { cat_a: "173" } }
function fixture() {
  const variants = [variant("variant_a", "M"), variant("variant_b", "Jedna veličina")]
  const product = {
    id: "prod_one",
    title: "Topla kapa",
    handle: "topla-kapa",
    status: "published",
    description: "<p>č ć š ž đ &amp; pamuk</p>\u0003",
    categories: [{ id: "cat_a" }],
    images: [{ url: photo }],
    variants,
    metadata: { gender: "male", age_group: "adult", material: "Pamuk" },
  }
  const data = {
    products: [product],
    campaigns: [],
    categories: [
      { id: "cat_a", name: "Kape", parent_category_id: "cat_b" },
      { id: "cat_b", name: "Odeća" },
    ],
  }
  const base = "https://tamir.rs/rs/products/topla-kapa"
  const offers = variants.map((v) => ({
    sku: v.sku,
    url: base + "?v_id=" + v.id,
    price: "1490",
    currency: "RSD",
    stock: "InStock",
  }))
  const checked = new Map([[photo, { width: 600, height: 600 }], ...offers.map((o) => [o.url, { offers }])])
  return { data, product, variants, checked, base, offers, photo }
}
module.exports = { settings, fixture }
