import { Alert, Button, Heading, Input, Label, Switch, Table, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"

type Delivery = { display_id: number; state: string; error_code: string | null }
type Config = { enabled: boolean; chatId: string; recent: Delivery[] }
type Request = (action: string, body?: unknown) => Promise<Config>
const states: Record<string, string> = {
  pending: "В очереди", sending: "Отправляется", sent: "Отправлено", stopped: "Остановлено",
  review: "Проверьте тему в Telegram", failed: "Не доставлено",
}
const errors: Record<string, string> = {
  ORDER_PRIVATE_FORUM_REQUIRED: "Нужна закрытая супергруппа с включёнными темами.",
  ORDER_FORUM_ID_REQUIRED: "Укажите числовой ID группы, начинающийся с -100.",
  TELEGRAM_ADMIN_RIGHTS_REQUIRED: "Дайте боту право управлять темами в группе.",
  TELEGRAM_NOT_CONFIGURED: "Сначала сохраните токен бота.",
  TELEGRAM_REQUEST_FAILED: "Telegram отклонил запрос. Проверьте группу и права бота.",
  TELEGRAM_UNAVAILABLE: "Telegram не отвечает.", TELEGRAM_RATE_LIMIT: "Telegram ограничил частоту запросов.",
  DELIVERY_UNKNOWN: "Telegram мог принять запрос. Автоматический повтор остановлен.",
  ORDER_CARD_UNAVAILABLE: "Не удалось подготовить карточку заказа.",
}
export function OrderNotifications({ request }: { request: Request }) {
  const [config, setConfig] = useState<Config>()
  const [enabled, setEnabled] = useState(false)
  const [chatId, setChatId] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const apply = (v: Config) => { setConfig(v); setEnabled(v.enabled); setChatId(v.chatId) }
  useEffect(() => {
    let active = true
    request("order-notifications").then(v => { if (active) apply(v) }).catch(e => { if (active) setError(e.message) })
    return () => { active = false }
  }, [request])
  async function submit(save: boolean) {
    setBusy(true); setError("")
    try { apply(await request("order-notifications", save ? { enabled, chatId } : undefined)) }
    catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }
  const dirty = config && (config.chatId !== chatId || config.enabled !== enabled)
  return <section className="flex flex-col gap-y-3">
    <Heading level="h3">Заказы с витрины</Heading>
    <Label htmlFor="orders-telegram-enabled">Создавать тему для каждого заказа</Label>
    <Switch id="orders-telegram-enabled" checked={enabled} onCheckedChange={setEnabled} disabled={!config || busy}/>
    <Label htmlFor="orders-telegram-group">ID закрытой группы для заказов</Label>
    <Input id="orders-telegram-group" placeholder="-100…" value={chatId} onChange={e => setChatId(e.target.value)} disabled={!config || busy}/>
    <Text size="small">В тему попадут имя, контакты и адрес доставки. На стенде укажите тестовую группу.</Text>
    {error && <Alert variant="error">{errors[error] ?? error}</Alert>}
    <div className="flex gap-x-2">
      <Button type="button" size="small" disabled={!dirty || busy} onClick={() => void submit(true)}>Сохранить уведомления о заказах</Button>
      <Button type="button" size="small" variant="secondary" disabled={!!dirty || busy} onClick={() => void submit(false)}>Обновить журнал</Button>
    </div>
    {!!config?.recent.length && <Table><Table.Header><Table.Row>
      <Table.HeaderCell>Заказ</Table.HeaderCell><Table.HeaderCell>Доставка в Telegram</Table.HeaderCell>
    </Table.Row></Table.Header><Table.Body>{config.recent.map(row => <Table.Row key={row.display_id}>
      <Table.Cell>№{row.display_id}</Table.Cell><Table.Cell>{states[row.state]} {row.error_code && (errors[row.error_code] ?? row.error_code)}</Table.Cell>
    </Table.Row>)}</Table.Body></Table>}
  </section>
}
