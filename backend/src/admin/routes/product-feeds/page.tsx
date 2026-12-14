import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ArrowDownTray, ArrowPath, ArrowUpRightOnBox, SquareTwoStack, Rss } from "@medusajs/icons"
import {
  Alert,
  Badge,
  Button,
  Container,
  Drawer,
  Heading,
  IconButton,
  Input,
  Label,
  Select,
  StatusBadge,
  Switch,
  Table,
  Tabs,
  Text,
  toast,
  usePrompt,
} from "@medusajs/ui"
import { useEffect, useState } from "react"
import type { Entry, FeedDashboard, Settings } from "../../../shared/product-feed"
import "./feed.css"

const tabs = ["Обзор", "Товары", "Диагностика", "Категории", "Настройки", "Журнал"]
const time = (s: string | null) =>
  s ? new Date(s).toLocaleString("ru-RU", { dateStyle: "short", timeStyle: "short" }) : "—"
const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((i) => i !== id) : [...list, id])
const statuses: Record<string, string> = {
  in_stock: "В наличии",
  out_of_stock: "Нет в наличии",
  backorder: "Под заказ",
}
async function request(body?: object): Promise<FeedDashboard> {
  const res = await fetch("/admin/product-feeds", {
    method: body ? "POST" : "GET",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: body ? JSON.stringify(body) : undefined,
  })
  const json = await res.json()
  if (!res.ok) throw Error(json.message || "Ошибка запроса")
  return json
}

function SkuTable({ rows, show, select }: { rows: Entry[]; show: boolean; select: (row: Entry) => void }) {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("all")
  const [page, setPage] = useState(0)
  const filtered = rows.filter(
    (r) =>
      (!show || r.error || r.warnings.length) &&
      [r.name, r.sku, r.id, r.error, ...r.warnings].join(" ").toLowerCase().includes(query.trim().toLowerCase()) &&
      (filter === "all" || (filter === "excluded" ? !!r.error : !r.error && r.stock === filter)),
  )
  const start = Math.min(page * 15, Math.max(0, Math.floor((filtered.length - 1) / 15) * 15))
  return (
    <>
      <div className="feed-line px-6 py-4">
        <div className="flex-1" style={{ minWidth: 180 }}>
          <Input
            type="search"
            placeholder="Название, SKU или причина"
            value={query}
            onChange={(e) => {
              setPage(0)
              setQuery(e.target.value)
            }}
          />
        </div>
        <div style={{ minWidth: 168 }}>
          <Select
            value={filter}
            onValueChange={(v) => {
              setPage(0)
              setFilter(v)
            }}
          >
            <Select.Trigger>
              <Select.Value />
            </Select.Trigger>
            <Select.Content>
              {Object.entries({ all: "Все статусы", ...statuses, excluded: "Исключено" }).map(([id, label]) => (
                <Select.Item key={id} value={id}>
                  {label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        </div>
      </div>
      <div className="feed-scroll">
        <Table>
          <Table.Header>
            <Table.Row>
              {["Товар", "Цена", "Статус", ""].map((t) => (
                <Table.HeaderCell key={t}>{t}</Table.HeaderCell>
              ))}
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {filtered.slice(start, start + 15).map((r) => (
              <Table.Row key={r.id} className="cursor-pointer" onClick={() => select(r)}>
                <Table.Cell>
                  <div className="flex items-center gap-3 py-2">
                    {r.image && (
                      <img
                        alt=""
                        width={36}
                        height={44}
                        className="rounded-md border border-ui-border-base object-cover"
                        style={{ height: 44 }}
                        loading="lazy"
                        src={r.image}
                      />
                    )}
                    <div>
                      <Text size="small" weight="plus">
                        {r.name}
                      </Text>
                      <Text className="text-ui-fg-subtle" size="xsmall">
                        {r.sku}
                      </Text>
                    </div>
                  </div>
                </Table.Cell>
                <Table.Cell>
                  {r.sale && <del className="block text-ui-fg-muted">{r.price}</del>}
                  {r.sale || r.price || "—"}
                </Table.Cell>
                <Table.Cell>
                  <StatusBadge color={r.error ? "red" : r.stock === "in_stock" ? "green" : "grey"}>
                    {r.error ? "Исключено" : statuses[r.stock || ""]}
                  </StatusBadge>
                  {(r.error || r.warnings.length > 0) && (
                    <Text size="xsmall" className="text-ui-fg-subtle">
                      {r.error || r.warnings[0]}
                    </Text>
                  )}
                </Table.Cell>
                <Table.Cell>
                  <Button size="small" variant="secondary">
                    {r.xml ? "XML" : "Подробнее"}
                  </Button>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </div>
      {!filtered.length && (
        <Text size="small" className="text-center text-ui-fg-subtle p-6">
          {show && !query ? "Нет замечаний" : "Ничего не найдено"}
        </Text>
      )}
      <Table.Pagination
        count={filtered.length}
        pageSize={15}
        pageIndex={start / 15}
        pageCount={Math.ceil(filtered.length / 15)}
        canNextPage={start + 15 < filtered.length}
        canPreviousPage={start > 0}
        nextPage={() => setPage(start / 15 + 1)}
        previousPage={() => setPage(start / 15 - 1)}
        translations={{ of: "из", results: "SKU", pages: "стр.", prev: "Назад", next: "Далее" }}
      />
    </>
  )
}

export default function ProductFeeds() {
  const [data, setData] = useState<FeedDashboard>()
  const [draft, setDraft] = useState<Settings>()
  const [tab, setTab] = useState(tabs[0])
  const [selected, select] = useState<Entry>()
  const [error, setError] = useState("")
  const [busy, setBusy] = useState("")
  const confirm = usePrompt()
  const dirty = !!draft && JSON.stringify(draft) !== JSON.stringify(data?.settings)
  async function load(action = "", extra: object = {}) {
    setBusy(action || "load")
    try {
      const result = await request(action ? { action, revision: data?.revision, ...extra } : undefined)
      setData(result)
      setDraft(result.settings)
      setError("")
      if (action && !result.error)
        toast.success(
          action === "validate"
            ? "Проверка запущена"
            : action === "settings"
              ? "Настройки сохранены"
              : result.pending
                ? "Идёт проверка ссылок"
                : "Готово",
        )
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось выполнить действие")
    } finally {
      setBusy("")
    }
  }
  useEffect(() => {
    void load()
  }, [])
  useEffect(() => {
    if (!data?.pending || busy || dirty || data.paused) return
    const timer = setTimeout(() => {
      void load()
    }, 15000)
    return () => clearTimeout(timer)
  }, [data, busy, dirty])
  if (!data || !draft)
    return (
      <Container>
        {error ? (
          <>
            <Alert variant="error">{error}</Alert>
            <Button variant="secondary" onClick={() => load()}>
              Повторить
            </Button>
          </>
        ) : (
          <Text>Загрузка товарных фидов…</Text>
        )}
      </Container>
    )
  const report = data.report
  const diagnostics = data.attempt || report
  const issues = diagnostics?.rows.filter((r) => r.error || r.warnings.length).length || 0
  const locked = !!busy || dirty
  const disabled = locked || !data.write
  const metrics = [
    ["Модели", report?.models],
    ["Выгружено SKU", report?.total],
    ["В наличии", report?.available],
    ["Нет в наличии", report?.soldOut],
    ["Под заказ", report?.backorder],
    ["Исключено", report?.excluded],
  ]
  async function restore(version: string) {
    if (
      await confirm({
        title: "Восстановить версию №" + version + "?",
        description:
          "На сайте появится сохранённый XML. Автообновление встанет на паузу до ручного возобновления.",
        confirmText: "Восстановить",
        cancelText: "Отмена",
        variant: "confirmation",
      })
    )
      await load("restore", { version })
  }
  async function download() {
    try {
      const response = await fetch("/feeds/products-rs", { cache: "no-store" })
      if (!response.ok || !response.headers.get("content-type")?.includes("application/xml")) throw Error()
      const a = document.createElement("a")
      a.href = URL.createObjectURL(await response.blob())
      a.download = "products-rs.xml"
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 5000)
    } catch {
      toast.error("XML пока недоступен")
    }
  }
  return (
    <div className="feed-panel flex flex-col gap-4">
      <Container className="p-0">
        <div className="feed-line justify-between px-6 py-4">
          <div>
            <div className="feed-line">
              <Heading>Товарные фиды</Heading>
              <StatusBadge
                color={data.paused ? "grey" : data.error ? "red" : data.pending || !report ? "orange" : "green"}
              >
                {data.paused
                  ? "Пауза"
                  : data.error
                    ? "Ошибка"
                    : data.pending
                      ? "Проверка"
                      : report
                        ? "Активен"
                        : "Подготовка"}
              </StatusBadge>
            </div>
            <Text size="small" className="text-ui-fg-subtle">
              Google Merchant Center · Сербия · sr-RS · RSD
            </Text>
          </div>
          <div className="feed-line">
            <IconButton
              title="Обновить данные экрана"
              aria-label="Обновить данные экрана"
              variant="transparent"
              disabled={locked}
              onClick={() => load()}
            >
              <ArrowPath />
            </IconButton>
            {data.write && (
              <>
                <Button
                  variant="secondary"
                  disabled={disabled}
                  isLoading={busy === "validate"}
                  onClick={() => load("validate")}
                >
                  Проверить фид
                </Button>
                <Button disabled={disabled} isLoading={busy === "refresh"} onClick={() => load("refresh")}>
                  Обновить сейчас
                </Button>
              </>
            )}
          </div>
        </div>
        <div className="feed-line border-t border-ui-border-base px-6 py-3">
          <div className="feed-url bg-ui-bg-subtle border border-ui-border-base rounded-lg">
            <Rss className="text-ui-fg-muted" />
            <code className="text-ui-fg-subtle text-xs">{data.url}</code>
            <IconButton
              variant="transparent"
              size="small"
              title="Копировать ссылку"
              aria-label="Копировать ссылку"
              onClick={() =>
                navigator.clipboard.writeText(data.url).then(
                  () => toast.success("Ссылка скопирована"),
                  () => toast.error("Нет доступа к буферу обмена"),
                )
              }
            >
              <SquareTwoStack />
            </IconButton>
          </div>
          <Button asChild variant="secondary">
            <a href={data.url} target="_blank" rel="noreferrer">
              <ArrowUpRightOnBox />
              Открыть XML
            </a>
          </Button>
          <Button variant="secondary" disabled={!report} onClick={download}>
            <ArrowDownTray />
            Скачать XML
          </Button>
        </div>
      </Container>
      {error && <Alert variant="error">{error}</Alert>}
      {data.error && <Alert variant="error">{data.error}</Alert>}
      {!!data.pending && (
        <Alert variant="warning">
          Осталось проверить ссылок и фото — {data.pending}.{" "}
          {report ? "Пока доступна предыдущая версия." : "Первый XML появится после проверки."}
        </Alert>
      )}
      {report?.warning && <Alert variant="warning">{report.warning}</Alert>}
      {data.paused && (
        <Alert variant="warning">
          Автообновление остановлено. Цены и остатки в опубликованном XML могут устареть.
        </Alert>
      )}
      {!data.write && <Alert>Доступ только для просмотра</Alert>}
      <Tabs value={tab} onValueChange={setTab}>
        <div className="feed-scroll">
          <Tabs.List>
            {tabs.map((t) => (
              <Tabs.Trigger key={t} value={t}>
                {t}
                {t === "Диагностика" && issues > 0 && (
                  <Badge size="2xsmall" className="ml-1" color="orange">
                    {issues}
                  </Badge>
                )}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </div>
        <Container className="mt-4 p-0">
          {tab === "Обзор" && (
            <>
              <section className="feed-line justify-between px-6 py-4">
                <div>
                  <Heading level="h2">Опубликованный каталог</Heading>
                  <Text className="text-ui-fg-subtle" size="small">
                    Последнее обновление · {time(data.updated)}　 Следующее · {time(data.next)}
                  </Text>
                </div>
                {report && <Badge>Версия №{data.active}</Badge>}
              </section>
              <div className="feed-stats border-y border-ui-border-base">
                {metrics.map(([k, v]) => (
                  <div className="px-6 py-4" key={k}>
                    <Text className="text-ui-fg-subtle" size="small">
                      {k}
                    </Text>
                    <div className="text-2xl font-medium tabular-nums">{v ?? "—"}</div>
                  </div>
                ))}
              </div>
              {report && (
                <section className="p-6">
                  <Heading level="h2">Изменения в этой версии</Heading>
                  <div className="mt-3 flex flex-col gap-2">
                    {Object.entries({ added: "Добавлено", changed: "Изменено", removed: "Удалено" }).map(
                      ([key, title]) => {
                        const ids = report.diff[key as keyof typeof report.diff]
                        return (
                          <details key={key}>
                            <summary className="cursor-pointer text-sm text-ui-fg-subtle">
                              {title} · {ids.length}
                            </summary>
                            <div className="feed-ids bg-ui-bg-subtle rounded-lg p-3 mt-2">
                              {ids.map((id) => (
                                <div key={id}>{report.rows.find((r) => r.id === id)?.sku || id}</div>
                              ))}
                            </div>
                          </details>
                        )
                      },
                    )}
                  </div>
                </section>
              )}
              <section className="border-t border-ui-border-base px-6 py-4 feed-line justify-between">
                <div>
                  <Heading level="h2">Диагностика</Heading>
                  <Text size="small" className="text-ui-fg-subtle">
                    {issues} SKU с замечаниями · Повторных проверок {data.retries.length}
                  </Text>
                </div>
                <Button variant="secondary" onClick={() => setTab("Диагностика")}>
                  Подробнее
                </Button>
              </section>
            </>
          )}
          {(tab === "Товары" || tab === "Диагностика") && (
            <>
              {tab === "Диагностика" && (
                <div className="border-b border-ui-border-base px-6 py-4">
                  <Heading level="h2">{data.attempt ? "Последняя попытка" : "Последняя публикация"}</Heading>
                  <Text size="small" className="text-ui-fg-subtle">
                    Проверяем карточки, предложения JSON-LD и доступность фото от 500 × 500 пикселей.
                  </Text>
                  {!!data.retries.length && (
                    <details className="mt-3 text-sm">
                      <summary>Повторная проверка · {data.retries.length}</summary>
                      <div className="feed-ids">
                        {data.retries.map((u) => (
                          <div key={u}>{u}</div>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              )}
              <SkuTable
                key={tab}
                rows={(tab === "Товары" ? report || diagnostics : diagnostics)?.rows || []}
                show={tab === "Диагностика"}
                select={select}
              />
            </>
          )}
          {tab === "Категории" && (
            <>
              <div className="p-6">
                <Heading level="h2">Категории витрины</Heading>
                <Text size="small" className="text-ui-fg-subtle">
                  Указывайте только проверенные ID из справочника Google. Пустое поле пропускается.
                </Text>
              </div>
              <div className="feed-scroll">
                <Table>
                  <Table.Header>
                    <Table.Row>
                      {["Путь", "ID Google", "Включена"].map((k) => (
                        <Table.HeaderCell key={k}>{k}</Table.HeaderCell>
                      ))}
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {Object.entries(diagnostics?.categories || {}).map(([id, name]) => (
                      <Table.Row key={id}>
                        <Table.Cell>{name || id}</Table.Cell>
                        <Table.Cell>
                          <Input
                            aria-label={"ID Google · " + name}
                            disabled={!data.write || !!busy}
                            value={draft.googleCategories[id] || ""}
                            placeholder="Не задан"
                            onChange={(e) => {
                              const googleCategories = { ...draft.googleCategories }
                              if (e.target.value) googleCategories[id] = e.target.value
                              else delete googleCategories[id]
                              setDraft({ ...draft, googleCategories })
                            }}
                          />
                        </Table.Cell>
                        <Table.Cell>
                          <Switch
                            aria-label={name || id}
                            disabled={!data.write || !!busy}
                            checked={!draft.excludedCategories.includes(id)}
                            onCheckedChange={() =>
                              setDraft({ ...draft, excludedCategories: toggle(draft.excludedCategories, id) })
                            }
                          />
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table>
              </div>
            </>
          )}
          {tab === "Настройки" && (
            <>
              <section className="feed-line justify-between px-6 py-4">
                <div>
                  <Heading level="h2">Автообновление</Heading>
                  <Text className="text-ui-fg-subtle" size="small">
                    На паузе по ссылке остаётся последняя версия.
                  </Text>
                </div>
                <Button
                  variant="secondary"
                  disabled={disabled}
                  onClick={() => load(data.paused ? "resume" : "pause")}
                >
                  {data.paused ? "Возобновить" : "Приостановить"}
                </Button>
              </section>
              <section className="feed-line justify-between px-6 py-4 border-t border-ui-border-base">
                <Label>Период обновления</Label>
                <Select
                  value={String(draft.minutes)}
                  disabled={!data.write || !!busy}
                  onValueChange={(v) => setDraft({ ...draft, minutes: Number(v) })}
                >
                  <Select.Trigger style={{ width: 130 }}>
                    <Select.Value />
                  </Select.Trigger>
                  <Select.Content>
                    {[1, 2, 3, 4, 5].map((v) => (
                      <Select.Item key={v} value={String(v)}>
                        {v} мин
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select>
              </section>
              {data.write && (
                <section className="feed-line justify-between px-6 py-4 border-t border-ui-border-base">
                  <div>
                    <Label>Публичный ключ витрины</Label>
                    <Text size="small" className="text-ui-fg-subtle">
                      Определяет канал продаж. Если ключ один, он выбирается автоматически.
                    </Text>
                  </div>
                  <Select
                    disabled={!!busy}
                    value={draft.keyId || "auto"}
                    onValueChange={(value) => setDraft({ ...draft, keyId: value === "auto" ? undefined : value })}
                  >
                    <Select.Trigger style={{ width: 260, maxWidth: "100%" }}>
                      <Select.Value />
                    </Select.Trigger>
                    <Select.Content>
                      <Select.Item value="auto">Автоматически</Select.Item>
                      {data.channels.map((k) => (
                        <Select.Item key={k.id} value={k.id}>
                          {k.title} · {k.id.slice(-6)}
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select>
                </section>
              )}
              <section className="px-6 py-4 border-t border-ui-border-base">
                <Heading level="h2">Исключённые модели</Heading>
                <Text size="small" className="text-ui-fg-subtle">
                  Откройте SKU во вкладке «Товары», чтобы исключить модель целиком.
                </Text>
                {draft.excludedProducts.map((id) => (
                  <div className="feed-line justify-between mt-3" key={id}>
                    <Text size="small">{diagnostics?.rows.find((r) => r.product === id)?.name || id}</Text>
                    <Button
                      size="small"
                      variant="secondary"
                      disabled={!data.write || !!busy}
                      onClick={() => setDraft({ ...draft, excludedProducts: toggle(draft.excludedProducts, id) })}
                    >
                      Вернуть
                    </Button>
                  </div>
                ))}
              </section>
            </>
          )}
          {tab === "Журнал" && (
            <>
              <Heading level="h2" className="px-6 py-4">
                История версий
              </Heading>
              {data.versions.map((v) => (
                <div key={v.id} className="feed-line justify-between px-6 py-3 border-t border-ui-border-base">
                  <Text size="small">
                    №{v.id}　 {time(v.created)} · {v.total} SKU
                  </Text>
                  {v.id === data.active ? (
                    <Badge color="green">Опубликовано</Badge>
                  ) : (
                    data.write && (
                      <Button size="small" variant="secondary" disabled={disabled} onClick={() => restore(v.id)}>
                        Восстановить
                      </Button>
                    )
                  )}
                </div>
              ))}
              <Heading level="h2" className="px-6 py-4 border-t border-ui-border-base">
                События и действия
              </Heading>
              <div className="feed-scroll">
                <Table>
                  <Table.Header>
                    <Table.Row>
                      {["Время", "Инициатор", "Событие", "Результат"].map((t) => (
                        <Table.HeaderCell key={t}>{t}</Table.HeaderCell>
                      ))}
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {data.log.map((l) => (
                      <Table.Row key={l.id}>
                        <Table.Cell>{time(l.at)}</Table.Cell>
                        <Table.Cell>{l.actor}</Table.Cell>
                        <Table.Cell>{l.action}</Table.Cell>
                        <Table.Cell>
                          {l.message}
                          {l.exclusions && (
                            <details className="mt-1">
                              <summary className="cursor-pointer">Причины исключения</summary>
                              <div className="feed-ids">
                                {l.exclusions.map((item, i) => (
                                  <div key={i}>
                                    {item.sku} · {item.reason}
                                  </div>
                                ))}
                              </div>
                            </details>
                          )}
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table>
              </div>
            </>
          )}
          {dirty && (
            <div className="feed-line justify-end border-t border-ui-border-base px-6 py-3">
              <Button variant="secondary" onClick={() => setDraft(data.settings)}>
                Отменить
              </Button>
              <Button disabled={!!busy} onClick={() => load("settings", { settings: draft })}>
                Сохранить изменения
              </Button>
            </div>
          )}
        </Container>
      </Tabs>
      <Drawer
        open={!!selected}
        onOpenChange={(v) => {
          if (!v) select(undefined)
        }}
      >
        <Drawer.Content>
          <Drawer.Header>
            <Drawer.Title>{selected?.name}</Drawer.Title>
            <Drawer.Description>{selected?.sku}</Drawer.Description>
          </Drawer.Header>
          {selected && (
            <>
              <Drawer.Body className="flex flex-col gap-3 overflow-auto p-6">
                <Text size="small" className="text-ui-fg-subtle">
                  {selected.id}
                </Text>
                {selected.error && <Alert variant="error">{selected.error}</Alert>}
                {selected.warnings.map((w, i) => (
                  <Alert key={i} variant="warning">
                    {w}
                  </Alert>
                ))}
                {selected.xml && <pre className="feed-xml bg-ui-bg-subtle rounded-lg p-4">{selected.xml}</pre>}
                <Button variant="secondary" asChild>
                  <a href={selected.link} target="_blank" rel="noreferrer">
                    Открыть карточку
                    <ArrowUpRightOnBox />
                  </a>
                </Button>
              </Drawer.Body>
              <Drawer.Footer>
                {data.write && (
                  <Button
                    variant="secondary"
                    disabled={locked}
                    onClick={() => {
                      setDraft({ ...draft, excludedProducts: toggle(draft.excludedProducts, selected.product) })
                      select(undefined)
                      setTab("Настройки")
                    }}
                  >
                    {draft.excludedProducts.includes(selected.product) ? "Вернуть модель" : "Исключить модель"}
                  </Button>
                )}
              </Drawer.Footer>
            </>
          )}
        </Drawer.Content>
      </Drawer>
    </div>
  )
}
export const config = defineRouteConfig({ label: "Товарные фиды", icon: Rss })
