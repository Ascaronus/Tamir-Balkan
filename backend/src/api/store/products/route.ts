import { GET as listProducts } from "@medusajs/medusa/api/store/products/route"
import { MedusaError } from "@medusajs/framework/utils"

// Scalar columns of the Medusa Product entity (including the collection and type keys).
const sortFields = new Set([
  "id", "title", "subtitle", "handle", "description", "is_giftcard", "status", "thumbnail",
  "weight", "length", "height", "width", "origin_country", "hs_code", "mid_code", "material",
  "discountable", "external_id", "type_id", "collection_id", "metadata", "created_at", "updated_at", "deleted_at",
])

export const GET: typeof listProducts = async (req, res) => {
  const { limit, offset, order } = req.validatedQuery
  for (const [field, value] of Object.entries({ limit, offset })) {
    if (value != null && (!Number.isSafeInteger(value) || Number(value) < 0)) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, `${field} must be a non-negative integer`)
    }
  }
  if (order !== undefined && !sortFields.has(order.replace(/^-/, ""))) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Unknown product order field")
  }
  // The normal Medusa route keeps the publishable-key, pricing and sales-channel filters.
  // Its free-text filter supplies the outer % characters for a substring match.
  const q = req.filterableFields.q
  if (typeof q === "string") {
    if (q.trim()) req.filterableFields.q = q.replace(/[\\%_]/g, "\\$&")
    else delete req.filterableFields.q
  }
  return listProducts(req, res)
}
