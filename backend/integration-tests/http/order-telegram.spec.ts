import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createRegionsWorkflow } from "@medusajs/medusa/core-flows"
import { randomBytes } from "node:crypto"
import { setupChat } from "../../src/utils/chat/schema"
import { setSecret } from "../../src/utils/chat/settings"
import { customerCartSchema } from "../../src/utils/customer-cart"
import { configureOrders, orderTelegramSchema, queueTable } from "../../src/utils/order-telegram/config"
import { loadCard } from "../../src/utils/order-telegram/card"
import { deliverOrder } from "../../src/utils/order-telegram/delivery"
import notify from "../../src/subscribers/order-telegram"

jest.mock("../../src/utils/order-email", () => ({ sendOrderEmail: jest.fn().mockResolvedValue(undefined) }))
jest.setTimeout(120000)
medusaIntegrationTestRunner({ inApp: true, env: {
  CHAT_ENCRYPTION_KEY: randomBytes(32).toString("hex"), MEDUSA_PUBLIC_BACKEND_URL: "https://test-api.tamir.rs",
}, testSuite: ({ api, getContainer }) => {
  it("queues a completed store cart once, excludes manual orders, sends the selected contacts and recovers a rejected send", async () => {
    const container = getContainer(), db = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
    await db.raw(customerCartSchema)
    await db.raw(orderTelegramSchema)
    await setupChat(db)
    await setSecret(db, "telegram", "123456:fixture-only")
    const group = "-1001234567"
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
        getChat: { id: Number(group), type: "supergroup", is_forum: true, username: isPublic ? "public" : undefined },
        getMe: { id: 123456 }, getChatMember: { status: "administrator", can_manage_topics: true },
        createForumTopic: { message_thread_id: calls.length }, sendMessage: { message_id: calls.length },
      }
      if (!(method in results)) throw Error("Unexpected Telegram method")
      return Response.json({ ok: true, result: results[method] })
    }
    isPublic = true
    await expect(configureOrders(db, { enabled: true, chatId: group }, transport)).rejects.toThrow("ORDER_PRIVATE_FORUM_REQUIRED")
    isPublic = false
    await configureOrders(db, { enabled: true, chatId: group }, transport)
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
    async function checkout(storefront: boolean) {
      const { data: { cart } } = await api.post("/store/carts", { region_id: region.id, email, shipping_address: address }, options)
      await carts.addLineItems(cart.id, [{ title: "Kapa", variant_title: "Blue", quantity: 2, unit_price: 12, requires_shipping: false }])
      if (storefront) await api.post(`/store/carts/${cart.id}`, { metadata: { tamir_checkout_source: "storefront" } }, options)
      await carts.addShippingMethods(cart.id, [{ name: "Kurir", amount: 3 }])
      const { data: { payment_collection } } = await api.post("/store/payment-collections", { cart_id: cart.id }, options)
      await api.post(`/store/payment-collections/${payment_collection.id}/payment-sessions`, { provider_id: "pp_system_default" }, options)
      const { data: completed } = await api.post(`/store/carts/${cart.id}/complete`, {}, options)
      expect(completed.type).toBe("order")
      return completed.order
    }
    const external = await checkout(false)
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
    await configureOrders(db, { enabled: false, chatId: group }, transport)
    const disabled = await checkout(true)
    await run(disabled.id)
    await configureOrders(db, { enabled: true, chatId: group }, transport)
    await run(disabled.id)
    expect(await db(queueTable).where({ order_id: disabled.id }).first()).toBeUndefined()

    const interrupted = await checkout(true)
    await run(interrupted.id)
    await deliverOrder(container, async (url, init) => {
      const response = await transport(url, init)
      if (String(url).endsWith("/createForumTopic")) {
        await configureOrders(db, { enabled: false, chatId: group }, transport)
        await configureOrders(db, { enabled: true, chatId: group }, transport)
      }
      return response
    })
    expect(await db(queueTable).where({ order_id: interrupted.id }).first()).toMatchObject({ state: "stopped", encrypted_card: null })
    expect(await work()).toBe(false)

  })
} })
