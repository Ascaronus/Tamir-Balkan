import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { staffLinkSchema } from "../../src/utils/staff-links"

jest.setTimeout(120000)
medusaIntegrationTestRunner({ inApp: true, testSuite: ({ api, getContainer }) => {
  it("links verified staff and customers one-to-one, authorizes active Medusa admins and preserves removal history", async () => {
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
    expect((await api.get(store, { headers: { "x-publishable-api-key": keys[0].token }, validateStatus: () => true })).status).toBe(401)
    expect((await api.get(store, a.options)).data).toEqual({ visible: false })
    expect((await api.get(path(a.id) + "?q=employee", a.options)).status).toBe(401)
    expect((await api.post(path(a.id), link, a.options)).status).toBe(401)
    expect((await api.get(path(a.id) + "?q=employee", manager.options)).data.users.map((u: { id: string }) => u.id)).toEqual([staff.id])
    const badges = async (kind: "customers" | "users", ...ids: string[]) => {
      const response = await api.get("/admin/assigned-admin-badges", { ...manager.options, params: { kind, ids: ids.join(",") } })
      expect(response.status).toBe(200)
      return response.data
    }
    const responses = await Promise.all([a, b].map(c => api.post(path(c.id), link, manager.options)))
    expect(responses.map(r => r.status).sort()).toEqual([200, 409])
    const [owner, other] = responses[0].status === 200 ? [a, b] : [b, a]
    const first = (await api.post(path(owner.id), link, manager.options)).data.link
    expect((await api.get(store, owner.options)).data).toEqual({ visible: true })
    expect((await api.get(store, other.options)).data).toEqual({ visible: false })
    expect(await badges("customers", owner.id, other.id)).toEqual({ ids: [], linked_ids: [owner.id] })
    expect(await badges("users", staff.id, manager.id)).toEqual({ ids: [], linked_ids: [staff.id] })
    const unlink = { action: "unlink", link_id: first.id }
    expect((await api.post(path(owner.id), unlink, manager.options)).data.link).toBeNull()
    expect((await api.get(store, owner.options)).data).toEqual({ visible: false })
    expect(await badges("customers", owner.id)).toEqual({ ids: [], linked_ids: [] })
    expect(await badges("users", staff.id)).toEqual({ ids: [], linked_ids: [] })
    const history = await db("tamir_customer_staff_link").where({ id: first.id }).first()
    expect(history).toMatchObject({ linked_by: manager.id, unlinked_by: manager.id })
    await api.post(path(owner.id), link, manager.options)
    expect((await api.post(path(owner.id), unlink, manager.options)).status).toBe(409)
    // A shortcut never changes credentials. Promotion is separate and requires a free customer.
    expect((await api.post(path(owner.id), { action: "grant_admin" }, manager.options)).status).toBe(409)
    expect((await api.post(path(other.id), { action: "grant_admin" }, other.options)).status).toBe(401)
    const grant = (await api.post(path(other.id), { action: "grant_admin" }, manager.options)).data.link
    expect(grant).toMatchObject({ mode: "admin" })
    expect(await badges("customers", owner.id, other.id)).toEqual({ ids: [other.id], linked_ids: [owner.id] })
    expect(await badges("users", staff.id, grant.user_id)).toEqual({ ids: [grant.user_id], linked_ids: [staff.id] })
    expect((await api.post(path(other.id), { action: "grant_admin" }, manager.options)).data.link.id).toBe(grant.id)
    expect((await api.post(store, {}, owner.options)).data).toEqual({ mode: "shortcut" })
    const credentials = { email: other.id === a.id ? "shopper@example.test" : "other@example.test", password: "local-fixture-password" }
    const journal = "/admin/staff-activity?customer_id=" + other.id
    expect((await api.get(journal, manager.options)).data).toEqual({ tracked: true, entries: [], next: null })
    const userJournal = "/admin/staff-activity?user_id=" + grant.user_id + "&kind=logins"
    expect((await api.get(userJournal, manager.options)).data).toEqual({ tracked: true, entries: [], next: null })
    const adminLogin = await api.post("/auth/user/emailpass", credentials)
    const granted = { ...other.options, headers: { authorization: "Bearer " + adminLogin.data.token } }
    expect((await api.get("/admin/users/me", granted)).data.user.id).toBe(grant.user_id)
    expect((await api.get(store, other.options)).data.visible).toBe(true)
    const session = await api.post("/auth/session", {}, granted)
    const cookie = session.headers["set-cookie"][0].split(";")[0]
    const sessionOptions = { ...granted, headers: { Cookie: cookie } }
    expect((await api.get("/admin/orders", sessionOptions)).status).toBe(200)
    expect((await api.post("/admin/product-tags", { value: "Staff access fixture" }, granted)).status).toBe(200)
    const third = await account("customer", "delegated@example.test")
    // Account administration stays with native staff. All targets here belong to this isolated fixture.
    expect((await api.post(path(third.id), { action: "grant_admin" }, sessionOptions)).status).toBe(403)
    expect((await api.post(path(other.id), { action: "unlink", link_id: grant.id }, granted)).status).toBe(403)
    expect((await api.post("/admin/invites", { email: "invite@example.test" }, granted)).status).toBe(403)
    expect((await api.delete("/admin/users/" + staff.id, granted)).status).toBe(403)
    expect((await api.post("/admin/users/" + staff.id, { first_name: "Changed" }, granted)).status).toBe(403)
    expect((await api.delete("/admin/customers/" + third.id, granted)).status).toBe(403)
    expect((await api.post("/admin/customers/" + third.id, { email: "changed@example.test" }, granted)).status).toBe(403)
    for (const actor of ["user", "customer"]) {
      const email = actor === "user" ? "employee@example.test" : "delegated@example.test"
      const changed = await api.post(`/auth/${actor}/emailpass/update`, { email, password: "unused-fixture-password" }, granted)
      expect(changed.status).toBe(401)
      expect((await api.post(`/auth/${actor}/emailpass`, { email, password: "local-fixture-password" })).status).toBe(200)
    }
    expect((await api.get("/admin/api-keys", granted)).status).toBe(403)
    expect((await api.get("/admin/staff-activity?user_id=" + staff.id, granted)).status).toBe(403)
    const loginHistory = (await api.get(userJournal, manager.options)).data
    expect(loginHistory.tracked).toBe(true)
    expect(loginHistory.entries).toEqual([expect.objectContaining({ path: "/auth/user/emailpass", status: 200 })])
    const own = await api.get("/admin/staff-activity?user_id=me", granted)
    expect(own.status).toBe(200)
    expect(own.data.entries).toEqual(expect.arrayContaining([
      expect.objectContaining({ method: "POST", path: "/auth/customer/emailpass/update", status: 401 }),
      expect.objectContaining({ method: "POST", path: "/admin/product-tags", status: 200 }),
      expect.objectContaining({ method: "GET", path: "/admin/orders", status: 200 }),
      expect.objectContaining({ method: "POST", path: "/auth/session", status: 200 }),
      expect.objectContaining({ method: "POST", path: "/auth/user/emailpass", status: 200 }),
      expect.objectContaining({ method: "DELETE", path: "/admin/users/" + staff.id, status: 403 }),
    ]))
    const visits = "/admin/staff-activity/visits"
    expect((await api.post(visits, { page: "/orders" }, manager.options)).status).toBe(403)
    expect((await api.post(visits, { page: "/orders?email=private" }, granted)).status).toBe(400)
    expect((await api.post(visits, { page: "/orders" }, granted)).status).toBe(204)
    await db("tamir_staff_activity").insert(Array.from({ length: 22 }, () => ({
      user_id: grant.user_id, method: "GET", path: "/admin/currencies", status: 304,
    })))
    const actions = (await api.get(journal + "&kind=actions", manager.options)).data.entries
    expect(actions).toEqual(expect.arrayContaining([
      expect.objectContaining({ method: "VIEW", path: "/orders" }),
      expect.objectContaining({ method: "POST", path: "/admin/product-tags" }),
      expect.objectContaining({ method: "DELETE", status: 403 }),
    ]))
    expect(actions.some((e: { path: string; method: string }) =>
      e.method === "GET" || [visits, "/auth/session"].includes(e.path))).toBe(false)
    expect((await api.get(journal, manager.options)).data.entries[0]).toMatchObject({ path: "/admin/currencies", status: 304 })
    const issueCode = async () => {
      const response = await api.post(store, {}, other.options)
      expect(response.data.mode).toBe("admin")
      return response.data.code
    }
    const exchange = (code: string, cookie?: string) => api.post("/store/customer-admin-session", { code }, {
      validateStatus: () => true, headers: { origin: "http://localhost:3000",
        "x-publishable-api-key": keys[0].token, ...(cookie ? { Cookie: cookie } : {}) },
    })
    const managerSession = await api.post("/auth/session", {}, manager.options)
    const code = await issueCode()
    const signedIn = await exchange(code, managerSession.headers["set-cookie"][0].split(";")[0])
    expect(signedIn.status).toBe(200)
    const bridged = { validateStatus: () => true, headers: { Cookie: signedIn.headers["set-cookie"][0].split(";")[0] } }
    expect((await api.get("/admin/users/me", bridged)).data.user.id).toBe(grant.user_id)
    expect((await api.get("/admin/invites", bridged)).status).toBe(403)
    expect((await exchange(code)).status).toBe(403)
    expect((await api.get(userJournal, manager.options)).data.entries).toEqual(expect.arrayContaining([
      expect.objectContaining({ path: "/store/customer-admin-session", status: 200 }),
    ]))
    const expired = await issueCode()
    await db("tamir_staff_sign_in_ticket").update({ expires_at: new Date(0) })
    expect((await exchange(expired)).status).toBe(403)
    const outstanding = await issueCode()
    const revoke = { action: "unlink", link_id: grant.id }
    expect((await api.post(path(other.id), revoke, manager.options)).data.link).toBeNull()
    expect((await exchange(outstanding)).status).toBe(403)
    expect((await api.post(store, {}, other.options)).status).toBe(403)
    expect((await api.get("/admin/orders", bridged)).status).toBe(401)
    expect(await badges("customers", other.id)).toEqual({ ids: [], linked_ids: [] })
    expect(await badges("users", grant.user_id)).toEqual({ ids: [], linked_ids: [] })
    expect((await api.post(path(third.id), { action: "grant_admin" }, sessionOptions)).status).toBe(401)
    expect((await api.get("/admin/orders", granted)).status).toBe(401)
    expect((await api.get("/admin/orders", sessionOptions)).status).toBe(401)
    expect((await api.get(store, other.options)).data.visible).toBe(false)
    expect((await api.get("/store/customers/me", other.options)).data.customer.id).toBe(other.id)
    expect((await api.get(journal, manager.options)).data.entries.length).toBeGreaterThan(0)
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
  })
} })
