import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { consumeStaffSignIn, staffSignInPath } from "../../../utils/staff-sign-in"
import { recordStaffActivity } from "../../../utils/staff-activity"

export async function POST(req: MedusaRequest<{ code?: unknown }>, res: MedusaResponse) {
  res.setHeader("Cache-Control", "private, no-store")
  const { projectConfig: { http } } = req.scope.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
  const origin = req.headers.origin
  if (!origin || origin === "null" || !http.storeCors.split(",").some(value => value.trim() === origin)) {
    return res.sendStatus(403)
  }
  const code = req.body?.code
  if (!req.is("application/json") || typeof code !== "string" || !/^[a-f0-9]{64}$/.test(code)) {
    return res.sendStatus(400)
  }
  const db = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const actor = await consumeStaffSignIn(db, code)
  if (!actor) return res.sendStatus(403)
  await recordStaffActivity(db, actor.actor_id, "POST", staffSignInPath, res)
  await new Promise<void>((resolve, reject) => req.session.regenerate((err: Error | null) => err ? reject(err) : resolve()))
  req.session.auth_context = actor
  await new Promise<void>((resolve, reject) => req.session.save((err: Error | null) => err ? reject(err) : resolve()))
  return res.status(200).json({ ok: true })
}
