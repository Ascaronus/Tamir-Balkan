import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { staffLinkSchema } from "../../src/utils/staff-links"

jest.setTimeout(120000)
medusaIntegrationTestRunner({ inApp: true, testSuite: ({ api, getContainer }) => {
  it("links verified staff and customers one-to-one, authorizes managers and preserves removal history", async () => {
    const container = getContainer()
    const db = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
    const auth = container.resolve(Modules.AUTH)
    const { data: keys } = await container.resolve(ContainerRegistrationKeys.QUERY)
      .graph({ entity: "api_key", fields: ["token"], filters: { type: "publishable" } })
    await db.raw(staffLinkSchema)
    async function account(actor: "customer" | "user", email: string) {
      const record = actor === "customer"
        ? await container.resolve(Modules.CUSTOMER).createCustomers({ email, has_account: true })
        : await container.resolve(Modules.USER).createUsers({ email })
      const body = { email, password: "local-fixture-password" }
      const { authIdentity } = await auth.register("emailpass", { body })
      await auth.updateAuthIdentities({ id: authIdentity!.id, app_metadata: { [actor + "_id"]: record.id } })
      const { data } = await api.post(`/auth/${actor}/emailpass`, body)
      return { id: record.id, options: { validateStatus: () => true, headers: {
        authorization: "Bearer " + data.token, "x-publishable-api-key": keys[0].token,
      } } }
    }
    const manager = await account("user", "manager@example.test")
    const staff = await account("user", "employee@example.test")
    const a = await account("customer", "shopper@example.test")
    const b = await account("customer", "other@example.test")
    const store = "/store/customer-admin-link"
    const path = (id: string) => `/admin/customers/${id}/staff-link`
    const link = { action: "link", user_id: staff.id }
    const oldManagers = process.env.STAFF_LINK_MANAGER_IDS
    try {
      process.env.STAFF_LINK_MANAGER_IDS = manager.id
      expect((await api.get(store, { headers: { "x-publishable-api-key": keys[0].token }, validateStatus: () => true })).status).toBe(401)
      expect((await api.get(store, a.options)).data).toEqual({ visible: false })
      expect((await api.get(path(a.id) + "?q=employee", staff.options)).status).toBe(403)
      expect((await api.post(path(a.id), link, staff.options)).status).toBe(403)
      expect((await api.get(path(a.id) + "?q=employee", manager.options)).data.users.map((u: { id: string }) => u.id)).toEqual([staff.id])
      const responses = await Promise.all([a, b].map(c => api.post(path(c.id), link, manager.options)))
      expect(responses.map(r => r.status).sort()).toEqual([200, 409])
      const [owner, other] = responses[0].status === 200 ? [a, b] : [b, a]
      const first = (await api.post(path(owner.id), link, manager.options)).data.link
      expect((await api.get(store, owner.options)).data).toEqual({ visible: true })
      expect((await api.get(store, other.options)).data).toEqual({ visible: false })
      const unlink = { action: "unlink", link_id: first.id }
      expect((await api.post(path(owner.id), unlink, manager.options)).data.link).toBeNull()
      expect((await api.get(store, owner.options)).data).toEqual({ visible: false })
      const history = await db("tamir_customer_staff_link").where({ id: first.id }).first()
      expect(history).toMatchObject({ linked_by: manager.id, unlinked_by: manager.id })
      await api.post(path(owner.id), link, manager.options)
      expect((await api.post(path(owner.id), unlink, manager.options)).status).toBe(409)
      // A shortcut never changes credentials. Promotion is separate and requires a free customer.
      expect((await api.post(path(owner.id), { action: "grant_admin" }, manager.options)).status).toBe(409)
      expect((await api.post(path(other.id), { action: "grant_admin" }, staff.options)).status).toBe(403)
      const grant = (await api.post(path(other.id), { action: "grant_admin" }, manager.options)).data.link
      expect(grant).toMatchObject({ mode: "admin" })
      expect((await api.post(path(other.id), { action: "grant_admin" }, manager.options)).data.link.id).toBe(grant.id)
      const credentials = { email: other.id === a.id ? "shopper@example.test" : "other@example.test", password: "local-fixture-password" }
      const adminLogin = await api.post("/auth/user/emailpass", credentials)
      const granted = { ...other.options, headers: { authorization: "Bearer " + adminLogin.data.token } }
      expect((await api.get("/admin/users/me", granted)).data.user.id).toBe(grant.user_id)
      expect((await api.get(store, other.options)).data.visible).toBe(true)
      const session = await api.post("/auth/session", {}, granted)
      const cookie = session.headers["set-cookie"][0].split(";")[0]
      const sessionOptions = { ...granted, headers: { Cookie: cookie } }
      expect((await api.get("/admin/orders", sessionOptions)).status).toBe(200)
      const revoke = { action: "unlink", link_id: grant.id }
      expect((await api.post(path(other.id), revoke, manager.options)).data.link).toBeNull()
      expect((await api.get("/admin/orders", granted)).status).toBe(401)
      expect((await api.get("/admin/orders", sessionOptions)).status).toBe(401)
      expect((await api.get(store, other.options)).data.visible).toBe(false)
      expect((await api.get("/store/customers/me", other.options)).data.customer.id).toBe(other.id)
      const fresh = await api.post("/auth/user/emailpass", credentials)
      expect((await api.get("/admin/users/me", { ...granted, headers: { authorization: "Bearer " + fresh.data.token } })).status).toBe(401)
      const again = (await api.post(path(other.id), { action: "grant_admin" }, manager.options)).data.link
      expect(again.user_id).not.toBe(grant.user_id)
      expect((await api.get("/admin/orders", sessionOptions)).status).toBe(401)
      expect((await api.post("/auth/token/refresh", {}, granted)).status).toBe(401)
      expect((await api.post(path(other.id), revoke, manager.options)).status).toBe(409)
      expect((await api.post(path(other.id), { action: "unlink", link_id: again.id }, manager.options)).data.link).toBeNull()
      await container.resolve(Modules.USER).softDeleteUsers([staff.id])
      expect((await api.get(store, owner.options)).data).toEqual({ visible: false })
    } finally {
      if (oldManagers === undefined) delete process.env.STAFF_LINK_MANAGER_IDS
      else process.env.STAFF_LINK_MANAGER_IDS = oldManagers
    }
  })
} })
