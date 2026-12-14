import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { published, run } from "../../../utils/product-feed/service"
export const AUTHENTICATE = false
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.setHeader("Cache-Control", "no-store")
  const db = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  try {
    await run(db, "Запрос XML")
  } catch {
    console.warn("[product-feed] Не удалось обновить снимок")
  }
  try {
    const xml = await published(db)
    if (xml) return res.status(200).set("Content-Type", "application/xml; charset=UTF-8").end(xml)
  } catch {
    console.warn("[product-feed] Не удалось прочитать снимок")
  }
  return res.status(503).set("Retry-After", "30").end()
}
