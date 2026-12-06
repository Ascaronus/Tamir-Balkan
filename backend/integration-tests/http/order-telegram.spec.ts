import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createRegionsWorkflow } from "@medusajs/medusa/core-flows"
import { randomBytes } from "node:crypto"
import jwt from "jsonwebtoken"
import { isAxiosError } from "axios"
import { setupChat } from "../../src/utils/chat/schema"
import { setSecret, saveSettings, settings } from "../../src/utils/chat/settings"
import { customerCartSchema } from "../../src/utils/customer-cart"
import { configureOrders, deliverySettings, orderTelegramSchema, queueTable, settingsTable } from "../../src/utils/order-telegram/config"
import { loadCard } from "../../src/utils/order-telegram/card"
import { deliverOrder } from "../../src/utils/order-telegram/delivery"
import notify from "../../src/subscribers/order-telegram"

jest.mock("../../src/utils/order-email", () => ({ sendOrderEmail: jest.fn().mockResolvedValue(undefined) }))
jest.setTimeout(120000)

// Medusa's Store API can report that completion is still in progress.
// Repeat only that response for the same cart; a persistent conflict fails the test.
async function waitForCompletion<T>(complete: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await complete()
    } catch (error) {
      if (!isAxiosError(error) || error.response?.status !== 409 ||
          error.response.data?.type !== "conflict" ||
          error.response.data?.code !== "invalid_state_error" ||
          attempt >= 7) throw error
      await new Promise(resolve => setTimeout(resolve, Math.min(250 * 2 ** attempt, 4000)))
    }
  }
}

describe("Store cart completion responses", () => {
  const busy = { isAxiosError: true, response: { status: 409, data: {
    type: "conflict", code: "invalid_state_error",
  } } }

  it("waits for an in-progress checkout and returns the confirmed order", async () => {
    const result = { type: "order", order: { id: "order_test" } }
    const post = jest.fn().mockRejectedValueOnce(busy).mockResolvedValue(result)
    await expect(waitForCompletion(post)).resolves.toBe(result)
    expect(post).toHaveBeenCalledTimes(2)
  })

  it("propagates other conflicts immediately and stops retrying a persistent busy cart", async () => {
    const other = { ...busy, response: { status: 409, data: { type: "TransactionNotStartedError", code: "invalid_state_error" } } }
    const conflict = jest.fn().mockRejectedValue(other)
    await expect(waitForCompletion(conflict)).rejects.toBe(other)
    expect(conflict).toHaveBeenCalledTimes(1)
    jest.useFakeTimers()
    try {
      const post = jest.fn().mockRejectedValue(busy)
      const failure = expect(waitForCompletion(post)).rejects.toBe(busy)
      await jest.runAllTimersAsync()
      await failure
      expect(post).toHaveBeenCalledTimes(8)
    } finally {
      jest.useRealTimers()
    }
  })
})
medusaIntegrationTestRunner({ inApp: true, env: {
  CHAT_ENCRYPTION_KEY: randomBytes(32).toString("hex"), MEDUSA_PUBLIC_BACKEND_URL: "https://test-api.tamir.rs",
}, testSuite: ({ api, getContainer }) => {
  it("queues a completed store cart once, excludes manual orders, sends the selected contacts and recovers a rejected send", async () => {
    const container = getContainer(), db = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
    await db.raw(customerCartSchema)
    await setupChat(db)
    await db.raw(orderTelegramSchema)
    await setSecret(db, "telegram", "123456:fixture-only")
    const group = "-1001234567"
    const replacement = "-1007654321"
    async function setGroup(id: string) {
      const { config, revision } = await settings(db)
      await saveSettings(db, { revision, config: { ...config, telegram: { ...config.telegram, chatId: id } } }, "test-manager")
    }
    const calls: { method: string; body: any }[] = []
    let rejectNext = false, lost = false, isPublic = false
    const transport: typeof fetch = async (url, init) => {
      const method = String(url).split("/").pop()!, body = JSON.parse(String(init!.body))
      calls.push({ method, body })
      if (method === "sendMessage" && rejectNext) {
        rejectNext = false
        return Response.json({ ok: false }, { status: 429 })
      }
      if (method === "sendMessage" && lost) throw Error("connection lost")
      const results: Record<string, unknown> = {
        getChat: { id: Number(body.chat_id), type: "supergroup", is_forum: true, username: isPublic ? "public" : undefined },
        getMe: { id: 123456 }, getChatMember: { status: "administrator", can_manage_topics: true },
        createForumTopic: { message_thread_id: calls.length }, sendMessage: { message_id: calls.length },
      }
      if (!(method in results)) throw Error("Unexpected Telegram method")
      return Response.json({ ok: true, result: results[method] })
    }
    await expect(configureOrders(db, { enabled: true }, transport)).rejects.toThrow("ORDER_FORUM_ID_REQUIRED")
    await setGroup(group)
    expect(await deliverySettings(db)).toMatchObject({ enabled: false, chatId: group })
    // Upgrade a previous installation whose order group differed from the support group.
    await db(settingsTable).insert({ origin: "https://test-api.tamir.rs", enabled: false, chat_id: replacement })
    const legacy = { order_id: "order_legacy_group", display_id: 0, origin: "https://test-api.tamir.rs", chat_id: replacement }
    await db(queueTable).insert({ ...legacy, encrypted_card: "old snapshot" })
    await db.raw(orderTelegramSchema)
    expect((await db(settingsTable).first()).chat_id).toBe(group)
    expect(await db(queueTable).where(legacy).first()).toMatchObject({ state: "stopped", encrypted_card: null })
    await db(queueTable).where(legacy).delete()
    isPublic = true
    await expect(configureOrders(db, { enabled: true }, transport)).rejects.toThrow("ORDER_PRIVATE_FORUM_REQUIRED")
    isPublic = false
    await configureOrders(db, { enabled: true }, transport)
    expect(calls.filter(c => c.method === "getChat").every(c => c.body.chat_id === group)).toBe(true)
    const run = (id: string) => notify({ event: { data: { id } }, container } as Parameters<typeof notify>[0])
    const orderService = container.resolve(Modules.ORDER)
    const manual = await orderService.createOrders({ currency_code: "rsd", items: [{ title: "Manual", quantity: 1, unit_price: 500 }] })
    await run(manual.id)
    for (const [email, phone] of [["only@example.test", ""], ["", "+381611111111"]]) {
      const single = await orderService.createOrders({
        currency_code: "rsd", ...(email && { email }),
        shipping_address: { first_name: "Ana", last_name: "Test", phone },
        items: [{ title: "A", quantity: 1, unit_price: 500 }, { title: "B", quantity: 2, unit_price: 400 }],
        shipping_methods: [{ name: "Local", amount: 250 }],
      })
      const card = (await loadCard(container, single.id)).join("\n")
      expect(card).toContain("Клиент: Ana Test")
      expect(card.includes("Телефон:")).toBe(!!phone)
      expect(card.includes("Email:")).toBe(!!email)
      expect(card).toContain(email || phone)
      expect(card).toContain("B — 2 ×")
      expect(card).toContain(new Intl.NumberFormat("sr-Latn-RS", { style: "currency", currency: "RSD" }).format(1550))
    }
    expect(await db(queueTable).first()).toBeUndefined()

    const carts = container.resolve(Modules.CART)
    const { result: [region] } = await createRegionsWorkflow(container).run({ input: { regions: [{
      name: "Telegram test", currency_code: "eur", countries: ["rs"], payment_providers: ["pp_system_default"],
    }] } })
    const { data: keys } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
      entity: "api_key", fields: ["token"], filters: { type: "publishable" },
    })
    const options = { headers: { "x-publishable-api-key": keys[0].token } }
    const address = { first_name: "Ana", last_name: "Test", phone: "+381600000000", address_1: "Test 1", city: "Novi Sad", country_code: "rs" }
    const email = "order@example.test"
    async function checkout(storefront: boolean, simulateInProgress = false) {
      const { data: { cart } } = await api.post("/store/carts", { region_id: region.id, email, shipping_address: address }, options)
      await carts.addLineItems(cart.id, [{ title: "Kapa", variant_title: "Blue", quantity: 2, unit_price: 12, requires_shipping: false }])
      if (storefront) await api.post(`/store/carts/${cart.id}`, { metadata: { tamir_checkout_source: "storefront" } }, options)
      await carts.addShippingMethods(cart.id, [{ name: "Kurir", amount: 3 }])
      const { data: { payment_collection } } = await api.post("/store/payment-collections", { cart_id: cart.id }, options)
      await api.post(`/store/payment-collections/${payment_collection.id}/payment-sessions`, { provider_id: "pp_system_default" }, options)
      const path = `/store/carts/${cart.id}/complete`
      const completionOptions = { headers: { ...options.headers, "Idempotency-Key": cart.id } }
      const post = jest.fn(async (): Promise<{ type: string; order: { id: string; display_id: number } }> => {
        const response = await api.post(path, {}, completionOptions)
        return response.data
      })
      // Exercise Medusa's real HTTP 409 serialization on the first checkout.
      // The next request uses the native workflow, payment session and database.
      const engine = container.resolve(Modules.WORKFLOW_ENGINE)
      const busy = simulateInProgress ? jest.spyOn(engine, "run").mockImplementationOnce(async () =>
        ({ transaction: { hasFinished: () => false } }) as never) : undefined
      const completed = await waitForCompletion(post).finally(() => busy?.mockRestore())
      if (simulateInProgress) expect(post.mock.calls.length).toBeGreaterThan(1)
      expect(completed.type).toBe("order")
      const links = await db("order_cart").where({ cart_id: cart.id }).whereNull("deleted_at").select("order_id")
      expect(links).toEqual([{ order_id: completed.order.id }])
      return completed.order
    }
    const external = await checkout(false, true)
    await run(external.id)
    expect(await db(queueTable).where({ order_id: external.id }).first()).toBeUndefined()
    const completed = await checkout(true)
    const id = completed.id
    for (let n = 0; n < 50 && !await db(queueTable).where({ order_id: id }).first(); n++)
      await new Promise(resolve => setTimeout(resolve, 50))
    expect(await db(queueTable).where({ order_id: id }).first()).toMatchObject({ state: "pending" })
    await Promise.all([run(id), run(id)])
    const work = () => deliverOrder(container, transport)
    await work()
    rejectNext = true
    await work()
    expect(await db(queueTable).where({ order_id: id }).first()).toMatchObject({ state: "pending", error_code: "TELEGRAM_RATE_LIMIT" })
    await db(queueTable).where({ order_id: id }).update({ next_at: new Date(0) })
    await work()
    expect(await work()).toBe(false)
    expect(calls.filter(c => c.method === "createForumTopic")).toHaveLength(1)
    expect(calls.find(c => c.method === "createForumTopic")!.body.name).toBe("Заказ №" + completed.display_id)
    const sent = calls.filter(c => c.method === "sendMessage")
    expect(sent).toHaveLength(2)
    expect(sent[0].body).toEqual(sent[1].body)
    for (const field of ["Клиент: Ana Test", "Телефон: " + address.phone, "Email: " + email,
      "Kapa · Blue", "2 ×", "Kurir", "Novi Sad", "При получении"]) expect(sent[1].body.text).toContain(field)
    expect(sent[1].body.reply_markup.inline_keyboard[0][0].url).toBe("https://test-api.tamir.rs/app/orders/" + id)
    expect(await db(queueTable).where({ order_id: id }).first()).toMatchObject({ state: "sent", encrypted_card: null })
    // A network failure after a write must never trigger an automatic second POST.
    const second = await checkout(true)
    await run(second.id)
    await work()
    lost = true
    await work()
    expect(await db(queueTable).where({ order_id: second.id }).first()).toMatchObject({ state: "review" })
    expect(await work()).toBe(false)
    await configureOrders(db, { enabled: false }, transport)
    const disabled = await checkout(true)
    await run(disabled.id)
    await configureOrders(db, { enabled: true }, transport)
    await run(disabled.id)
    expect(await db(queueTable).where({ order_id: disabled.id }).first()).toBeUndefined()

    const waiting = await checkout(true)
    await run(waiting.id)
    await db(queueTable).where({ order_id: waiting.id }).update({ next_at: new Date(Date.now() + 60000) })
    const interrupted = await checkout(true)
    await run(interrupted.id)
    await deliverOrder(container, async (url, init) => {
      const response = await transport(url, init)
      if (String(url).endsWith("/createForumTopic")) {
        await setGroup(replacement)
      }
      return response
    })
    expect(await db(queueTable).where({ order_id: interrupted.id }).first()).toMatchObject({ state: "stopped", encrypted_card: null })
    expect(await db(queueTable).where({ order_id: waiting.id }).first()).toMatchObject({ state: "stopped" })
    expect(await deliverySettings(db)).toMatchObject({ enabled: true, chatId: replacement })
    lost = false
    const fresh = await checkout(true)
    await run(fresh.id)
    const start = calls.length
    await work()
    await work()
    const writes = calls.slice(start).filter(c => ["createForumTopic", "sendMessage"].includes(c.method))
    expect(writes.map(c => [c.method, c.body.chat_id])).toEqual([["createForumTopic", replacement], ["sendMessage", replacement]])
    const reader = await container.resolve(Modules.USER).createUsers({ email: "qa-order-reader@example.test" })
    const jwtSecret = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE).projectConfig.http.jwtSecret!
    const authorization = "Bearer " + jwt.sign({ actor_type: "user", actor_id: reader.id,
      auth_identity_id: "auth_" + reader.id, app_metadata: { user_id: reader.id } }, jwtSecret, { expiresIn: "5m" })
    const path = `/admin/orders/${fresh.id}/telegram-delivery`
    expect((await api.get(path, { validateStatus: () => true })).status).toBe(401)
    expect((await api.get(path, { headers: { authorization } })).data).toEqual({
      enabled: true, delivery: { order_id: fresh.id, display_id: fresh.display_id, state: "sent", error_code: null },
    })
    expect((await deliverySettings(db, fresh.id)).recent).toEqual([
      expect.objectContaining({ order_id: fresh.id, chat_id: replacement, state: "sent" }),
    ])
    expect(await work()).toBe(false)

  })
} })
