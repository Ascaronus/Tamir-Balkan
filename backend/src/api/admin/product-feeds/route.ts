import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { command, dashboard, run } from "../../../utils/product-feed/service"
import { FeedError } from "../../../utils/product-feed/catalog"
import { isAppointed } from "../../../utils/staff-access-policy"

async function handle(req: AuthenticatedMedusaRequest, res: MedusaResponse, update: boolean) {
  res.setHeader("Cache-Control", "private, no-store")
  const actor = req.auth_context
  if (actor?.actor_type !== "user" || !actor.actor_id || (update && isAppointed(actor.actor_id)))
    return res.status(403).json({ message: "Недостаточно прав" })
  const db = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  try {
    if (update) {
      const input = command.safeParse(req.body)
      if (!input.success)
        return res.status(400).json({ message: "Проверьте интервал, исключения и коды категорий" })
      await run(db, actor.actor_id, input.data)
    }
    return res.json(await dashboard(db, !isAppointed(actor.actor_id)))
  } catch (error) {
    return error instanceof FeedError
      ? res.status(409).json({ message: error.message })
      : res.status(503).json({ message: "Не удалось загрузить товарный фид" })
  }
}
export const GET = (req: AuthenticatedMedusaRequest, res: MedusaResponse) => handle(req, res, false)
export const POST = (req: AuthenticatedMedusaRequest, res: MedusaResponse) => handle(req, res, true)
