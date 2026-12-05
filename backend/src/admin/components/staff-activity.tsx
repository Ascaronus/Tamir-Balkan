import { Badge, Button, Container, Heading, Table, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"

import { sectionName, visitedPage } from "../../utils/staff-pages"

type Entry = { id: string; at: string; method: string; path: string; status: number | null }
type Page = { tracked: boolean; entries: Entry[]; next: string | null }

function activityName(entry: Entry) {
  if (entry.path === "/store/customer-admin-session") return entry.status === 200 ? "Вход с витрины" : "Попытка входа с витрины"
  if (entry.path === "/auth/user/emailpass") return entry.status === 200 ? "Успешный вход" : entry.status === 401 ? "Вход отклонён" : "Попытка входа"
  if (entry.path === "/auth/session") return entry.method === "DELETE" ? "Выход" : "Открытие сессии"
  if (entry.path === "/auth/token/refresh") return "Обновление сессии"
  if (entry.method === "VIEW") return "Открыл страницу"
  if (entry.path.startsWith("/auth/")) return entry.path.endsWith("/reset-password") ? "Запрос сброса пароля" : "Смена пароля"
  if (entry.path.endsWith("/staff-link")) return "Управление доступом к админке"
  if (entry.path.endsWith("/metadata")) return "Изменение дополнительных полей"
  if (entry.path.endsWith("/fulfillments")) return "Подготовка заказа к отправке"
  if (entry.path.endsWith("/shipments")) return "Регистрация отправки"
  if (entry.path.endsWith("/cancel")) return "Отмена"
  if (entry.path.endsWith("/capture")) return "Подтверждение оплаты"
  if (entry.path.endsWith("/reply")) return "Ответ в чате"
  if (entry.method === "DELETE") return "Удаление"
  if (entry.path === "/admin/invites" && entry.method === "POST") return "Приглашение сотрудника"
  if (entry.path === "/admin/product-tags" && entry.method === "POST") return "Добавление метки товара"
  return entry.method === "GET" || entry.method === "HEAD" ? "Загрузка данных" : "Изменение данных"
}

function objectName(entry: Entry) {
  if (entry.method === "VIEW") return visitedPage(entry.path)
  if (entry.path.startsWith("/auth/") || entry.path.startsWith("/store/")) return "Учётная запись"
  const [, , area, id] = entry.path.split("/")
  const section = sectionName(area) ?? "Админка"
  return id && /^[a-z]+_[a-z0-9_-]+$/i.test(id) ? section + " · " + id : section
}

function resultName(status: number | null) {
  if (status === null) return "В обработке"
  if (status === 304) return "Данные не изменились"
  if (status === 401) return "Требуется вход"
  if (status === 403) return "Недостаточно прав"
  if (status === 404) return "Объект не найден"
  if (status === 409) return "Конфликт изменений"
  if (status === 499) return "Запрос прерван"
  if (status >= 500) return "Ошибка сервера"
  return status >= 400 ? "Запрос отклонён" : "Успешно"
}

const views = { actions: "Действия", logins: "Входы", requests: "Технический журнал" } as const
export function StaffActivity({ target }: { target: string }) {
  const [kind, setKind] = useState<keyof typeof views>("actions")
  const technical = kind === "requests"
  const [cursors, setCursors] = useState<string[]>([""])
  const [page, setPage] = useState<Page | null>(null)
  const [error, setError] = useState("")
  const [hidden, setHidden] = useState(false)
  const [revision, setRevision] = useState(0)
  const cursor = cursors[cursors.length - 1]
  useEffect(() => {
    const refresh = (event: Event) => {
      if (target === "customer_id=" + encodeURIComponent((event as CustomEvent<string>).detail)) {
        setCursors([""]); setRevision(n => n + 1)
      }
    }
    const visit = () => {
      if (target.startsWith("user_id=") && kind === "actions" && !cursor) setRevision(n => n + 1)
    }
    window.addEventListener("tamir:visit-recorded", visit)
    window.addEventListener("tamir:staff-access-changed", refresh)
    return () => { window.removeEventListener("tamir:staff-access-changed", refresh); window.removeEventListener("tamir:visit-recorded", visit) }
  }, [target, kind, cursor])
  useEffect(() => {
    const abort = new AbortController()
    setError(""); setPage(null); setHidden(false)
    fetch("/admin/staff-activity?" + target + (technical ? "" : "&kind=" + kind) + (cursor ? "&before=" + cursor : ""), {
      signal: abort.signal, credentials: "same-origin", cache: "no-store",
    }).then(async response => {
      if (response.status === 403) { setHidden(true); return }
      if (!response.ok) throw Error("Не удалось загрузить журнал")
      const result: Page = await response.json()
      if (!abort.signal.aborted) setPage(result)
    }).catch(e => { if (!abort.signal.aborted) setError(e.message) })
    return () => abort.abort()
  }, [target, cursor, revision, kind, technical])
  if (hidden || (target.startsWith("customer_id=") && page?.tracked === false)) return null
  return <Container className="divide-y p-0">
    <div className="flex items-center justify-between gap-x-3 px-6 py-4">
      <Heading level="h2">Журнал действий</Heading>
      <Button size="small" variant="secondary" onClick={() => setRevision(n => n + 1)}>Обновить</Button>
    </div>
    {page?.tracked !== false && <div className="flex gap-x-2 px-6 py-3">
      {(Object.keys(views) as (keyof typeof views)[]).map(view =>
        <Button key={view} size="small" variant={kind === view ? "primary" : "secondary"}
          aria-pressed={kind === view} onClick={() => { setCursors([""]); setKind(view) }}>{views[view]}</Button>)}
    </div>}
    {error ? <Text role="alert" className="px-6 py-4">{error}</Text> : !page?.entries.length ?
      <Text className="text-ui-fg-subtle px-6 py-4">{!page ? "Загрузка…" : !page.tracked ? "Журнал ведётся для сотрудников, назначенных из карточки покупателя." : kind === "logins" ? "Входов в Medusa Admin пока не зарегистрировано." : "Действий в Medusa Admin пока не зарегистрировано."}</Text> :
      <div className="overflow-x-auto"><Table>
        <Table.Header><Table.Row>{["Время", "Действие", technical ? "Адрес запроса" : "Где", "Результат"].map(title =>
          <Table.HeaderCell key={title}>{title}</Table.HeaderCell>)}</Table.Row></Table.Header>
        <Table.Body>{page.entries.map(entry => <Table.Row key={entry.id}>
          <Table.Cell>{new Date(entry.at).toLocaleString()}</Table.Cell>
          <Table.Cell>{technical ? entry.method : activityName(entry)}</Table.Cell><Table.Cell>{technical ? entry.path : objectName(entry)}</Table.Cell>
          <Table.Cell><Badge size="2xsmall" color={entry.status === null ? "grey" : entry.status < 400 ? "green" : "red"}>
            {technical && entry.status !== null ? entry.status + " · " : ""}{resultName(entry.status)}
          </Badge></Table.Cell>
        </Table.Row>)}</Table.Body>
      </Table></div>}
    {(cursors.length > 1 || page?.next) && <div className="flex justify-end gap-x-2 px-6 py-3">
      <Button size="small" variant="secondary" disabled={cursors.length === 1} onClick={() => setCursors(v => v.slice(0, -1))}>Новее</Button>
      <Button size="small" variant="secondary" disabled={!page?.next} onClick={() => page?.next && setCursors(v => [...v, page.next!])}>Старее</Button>
    </div>}
  </Container>
}
