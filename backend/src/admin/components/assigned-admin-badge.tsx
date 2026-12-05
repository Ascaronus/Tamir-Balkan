import { Badge } from "@medusajs/ui"
import { useEffect, useMemo, useState, type ReactNode } from "react"

import { useAppointedStaff } from "./staff-role"

type Kind = "customers" | "users"
type BadgeMode = "admin" | "shortcut"
type RecordWithId = { id: string }

function useBadges(kind: Kind, ids: string) {
  const limited = useAppointedStaff()
  const [revision, refresh] = useState(0)
  const [result, setResult] = useState<{ key: string; modes: Map<string, BadgeMode> }>()
  const key = kind + ":" + ids + ":" + revision
  useEffect(() => {
    const reload = () => refresh(n => n + 1)
    window.addEventListener("tamir:staff-access-changed", reload)
    window.addEventListener("focus", reload)
    return () => {
      window.removeEventListener("tamir:staff-access-changed", reload)
      window.removeEventListener("focus", reload)
    }
  }, [])
  useEffect(() => {
    if (limited || !ids) return
    const abort = new AbortController()
    fetch("/admin/assigned-admin-badges?" + new URLSearchParams({ kind, ids }), {
      credentials: "same-origin", cache: "no-store", signal: abort.signal,
    }).then(async r => {
      if (!r.ok) return
      const data = await r.json()
      const modes = new Map<string, BadgeMode>()
      for (const id of data.ids) modes.set(id, "admin")
      for (const id of data.linked_ids ?? []) modes.set(id, "shortcut")
      if (!abort.signal.aborted) setResult({ key, modes })
    }).catch(() => { /* Keep the email usable when badges cannot be loaded. */ })
    return () => abort.abort()
  }, [kind, ids, key, limited])
  return !limited && result?.key === key ? result.modes : undefined
}

export function useBadgeRows<T extends RecordWithId>(rows: T[] | undefined, kind: Kind) {
  const badges = useBadges(kind, (rows ?? []).map(row => row.id).join(","))
  return useMemo(() => rows?.map(row => ({ ...row, tamirBadgeMode: badges?.get(row.id) })), [rows, badges])
}

export function BadgeEmail({ mode, children }: { mode?: BadgeMode; children: ReactNode }) {
  if (!mode) return <>{children}</>
  return <span className="inline-flex max-w-full items-center gap-x-2">
    <span className="min-w-0 truncate">{children}</span>
    {mode === "admin"
      ? <Badge size="2xsmall" color="blue" className="shrink-0" data-testid="assigned-admin-badge">admin</Badge>
      : <Badge size="2xsmall" color="purple" className="shrink-0" data-testid="staff-link-badge"
          title="Покупатель связан с существующим администратором Medusa">Привязка</Badge>}
  </span>
}

export function DetailEmail({ kind, record }: { kind: Kind; record: RecordWithId & { email: string } }) {
  const badges = useBadges(kind, record.id)
  return <BadgeEmail mode={badges?.get(record.id)}>{record.email}</BadgeEmail>
}
