import { Badge, Button, Container, Heading, Table, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"

type Entry = { id: string; at: string; method: string; path: string; status: number | null }
type Page = { entries: Entry[]; next: string | null }

function activityName(entry: Entry) {
  if (entry.path === "/auth/user/emailpass") return "Попытка входа"
  if (entry.path === "/auth/session") return entry.method === "DELETE" ? "Выход" : "Открытие сессии"
  if (entry.path === "/auth/token/refresh") return "Обновление сессии"
  return ({ GET: "Просмотр", HEAD: "Проверка", POST: "Запись", DELETE: "Удаление" } as Record<string, string>)[entry.method] ?? entry.method
}

export function StaffActivity({ target, hideEmpty = false }: { target: string; hideEmpty?: boolean }) {
  const [cursors, setCursors] = useState<string[]>([""])
  const [page, setPage] = useState<Page | null>(null)
  const [error, setError] = useState("")
  const [hidden, setHidden] = useState(false)
  const [revision, setRevision] = useState(0)
  const cursor = cursors[cursors.length - 1]
  useEffect(() => {
    const abort = new AbortController()
    setError(""); setPage(null); setHidden(false)
    fetch("/admin/staff-activity?" + target + (cursor ? "&before=" + cursor : ""), {
      signal: abort.signal, credentials: "same-origin", cache: "no-store",
    }).then(async response => {
      if (response.status === 403) { setHidden(true); return }
      if (!response.ok) throw Error("Не удалось загрузить журнал")
      const result: Page = await response.json()
      if (!abort.signal.aborted) setPage(result)
    }).catch(e => { if (!abort.signal.aborted) setError(e.message) })
    return () => abort.abort()
  }, [target, cursor, revision])
  if (hidden || (hideEmpty && !cursor && !error && !page?.entries.length)) return null
  return <Container className="divide-y p-0">
    <div className="flex items-center justify-between gap-x-3 px-6 py-4">
      <Heading level="h2">Журнал действий</Heading>
      <Button size="small" variant="secondary" onClick={() => setRevision(n => n + 1)}>Обновить</Button>
    </div>
    {error ? <Text role="alert" className="px-6 py-4">{error}</Text> : !page?.entries.length ?
      <Text className="text-ui-fg-subtle px-6 py-4">{page ? "Действий пока нет" : "Загрузка…"}</Text> :
      <div className="overflow-x-auto"><Table>
        <Table.Header><Table.Row>{["Время", "Действие", "Объект", "Результат"].map(title =>
          <Table.HeaderCell key={title}>{title}</Table.HeaderCell>)}</Table.Row></Table.Header>
        <Table.Body>{page.entries.map(entry => <Table.Row key={entry.id}>
          <Table.Cell>{new Date(entry.at).toLocaleString()}</Table.Cell>
          <Table.Cell>{activityName(entry)} <span className="text-ui-fg-muted">({entry.method})</span></Table.Cell><Table.Cell>{entry.path}</Table.Cell>
          <Table.Cell><Badge size="2xsmall" color={entry.status === null ? "grey" : entry.status < 400 ? "green" : "red"}>
            {entry.status ?? "Принят"}
          </Badge></Table.Cell>
        </Table.Row>)}</Table.Body>
      </Table></div>}
    {(cursors.length > 1 || page?.next) && <div className="flex justify-end gap-x-2 px-6 py-3">
      <Button size="small" variant="secondary" disabled={cursors.length === 1} onClick={() => setCursors(v => v.slice(0, -1))}>Новее</Button>
      <Button size="small" variant="secondary" disabled={!page?.next} onClick={() => page?.next && setCursors(v => [...v, page.next!])}>Старее</Button>
    </div>}
  </Container>
}
