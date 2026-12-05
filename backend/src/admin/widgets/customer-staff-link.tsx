import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminCustomer, DetailWidgetProps } from "@medusajs/framework/types"
import { Button, Container, Heading, Input, Label, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"

type Staff = { id: string; email: string; first_name?: string; last_name?: string }
type Link = { mode: "admin" | "shortcut"; id: string; user_id: string; email?: string | null }
type State = { link: Link | null }

async function request<T>(path: string, body?: object): Promise<T> {
  const response = await fetch(path, { credentials: "same-origin", cache: "no-store",
    ...(body && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) })
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw Object.assign(new Error(data.message || "Не удалось загрузить связь"), { status: response.status })
  }
  return response.json()
}

function LinkEditor({ customer }: { customer: AdminCustomer }) {
  const path = `/admin/customers/${encodeURIComponent(customer.id)}/staff-link`
  const [state, setState] = useState<State | null>(null)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Staff[] | null>(null)
  const [selected, setSelected] = useState<Staff | null>(null)
  const [confirmGrant, setConfirmGrant] = useState(false)
  const [confirmRemoval, setConfirmRemoval] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let current = true
    request<State>(path).then(data => { if (current) setState(data) }).catch(e => {
      if (current && e.status !== 403 && e.status !== 401) setError(e.message)
    })
    return () => { current = false }
  }, [path])

  async function search() {
    setBusy(true); setError(""); setResults(null); setSelected(null)
    try { setResults((await request<{ users: Staff[] }>(path + "?q=" + encodeURIComponent(query.trim()))).users) }
    catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }

  async function save(body: object) {
    setBusy(true); setError("")
    try {
      setState(await request<State>(path, body))
      window.dispatchEvent(new CustomEvent("tamir:staff-access-changed", { detail: customer.id }))
      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel("tamir-staff-access")
        channel.postMessage("changed")
        channel.close()
      }
      setConfirmGrant(false)
      setResults(null); setSelected(null); setConfirmRemoval(false); setQuery("")
    } catch (e) {
      const conflict = (e as { status?: number }).status === 409
      setError((e as Error).message)
      if (conflict) {
        setSelected(null); setConfirmRemoval(false); setConfirmGrant(false)
        try { setState(await request<State>(path)) } catch { setState(null) }
      }
    } finally { setBusy(false) }
  }

  if (!state && !error) return null
  return <Container className="flex flex-col gap-y-3">
    <Heading level="h2">Доступ к админке</Heading>
    {error && <Text role="alert">{error}</Text>}
    {state?.link ? <>
      <Text>{state.link.mode === "admin" ? "Администратор" : "Ссылка на вход сотрудника"} · {state.link.email || state.link.user_id}</Text>
      {confirmRemoval ? <>
        <Text>{state.link.mode === "admin" ? "Отозвать доступ? Текущая сессия потеряет доступ к данным админки." : "Убрать ссылку на админку у этого покупателя?"}</Text>
        <Button disabled={busy} onClick={() => save({ action: "unlink", link_id: state.link!.id })}>{state.link.mode === "admin" ? "Подтвердить отзыв" : "Подтвердить отвязку"}</Button>
        <Button variant="secondary" disabled={busy} onClick={() => setConfirmRemoval(false)}>Отмена</Button>
      </> : <Button variant="secondary" onClick={() => setConfirmRemoval(true)}>{state.link.mode === "admin" ? "Отозвать доступ" : "Отвязать"}</Button>}
    </> : state && (customer.has_account ? <>
      {confirmGrant ? <>
        <Text>Дать {customer.email} доступ к работе с магазином? Управление учётными записями и правами остаётся у штатных администраторов.</Text>
        <Button disabled={busy} onClick={() => save({ action: "grant_admin" })}>Подтвердить назначение</Button>
        <Button variant="secondary" disabled={busy} onClick={() => setConfirmGrant(false)}>Отмена</Button>
      </> : <Button disabled={busy} onClick={() => { setConfirmGrant(true); setSelected(null); setResults(null) }}>Назначить администратором</Button>}
      {!confirmGrant && <>
      <Text>Можно также показать ссылку на вход существующему сотруднику. Он войдёт с учётной записью сотрудника.</Text>
      <form className="flex flex-col gap-y-2" onSubmit={event => { event.preventDefault(); void search() }}>
        <Label htmlFor="staff-link-query">Имя или почта сотрудника</Label>
        <Input id="staff-link-query" maxLength={254} value={query} disabled={busy}
          onChange={e => { setQuery(e.target.value); setSelected(null); setResults(null) }} />
        <Button type="submit" variant="secondary" disabled={busy || !query.trim()}>Найти сотрудника</Button>
      </form>
      {results?.length === 0 && <Text role="status">Сотрудники не найдены</Text>}
      {results && results.length > 0 && <ul aria-label="Результаты поиска сотрудников">{results.map(user => <li key={user.id}>
        <Button variant="transparent" disabled={busy} onClick={() => setSelected(user)}>
          {[user.first_name, user.last_name, user.email].filter(Boolean).join(" ")}
        </Button>
      </li>)}</ul>}
      {selected && <>
        <Text>Покупатель: {customer.email} · {customer.id}</Text>
        <Text>Сотрудник: {selected.email} · {selected.id}</Text>
        <Button disabled={busy} onClick={() => save({ action: "link", user_id: selected.id })}>Подтвердить привязку</Button>
      </>}
      </>}
    </> : <Text>Для привязки покупателю нужно зарегистрироваться на витрине.</Text>)}
  </Container>
}

export default function CustomerStaffLink({ data }: DetailWidgetProps<AdminCustomer>) {
  return <LinkEditor key={data.id} customer={data} />
}
export const config = defineWidgetConfig({ zone: "customer.details.side.after" })
