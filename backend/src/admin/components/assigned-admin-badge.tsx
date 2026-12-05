import { Badge } from "@medusajs/ui"
import { useEffect, useMemo, useState, type ReactNode } from "react"

import { useAppointedStaff } from "./staff-role"

type Kind = "customers" | "users"
type RecordWithId = { id: string }

function useBadges(kind: Kind, ids: string) {
  const limited = useAppointedStaff()
  const [revision, refresh] = useState(0)
  const [result, setResult] = useState<{ key: string; ids: string[] }>()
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
      if (!abort.signal.aborted) setResult({ key, ids: data.ids })
    }).catch(() => { /* Keep the email usable when badges cannot be loaded. */ })
    return () => abort.abort()
  }, [kind, ids, key, limited])
  return !limited && result?.key === key ? result.ids : undefined
}

export function useBadgeRows<T extends RecordWithId>(rows: T[] | undefined, kind: Kind) {
  const badges = useBadges(kind, (rows ?? []).map(row => row.id).join(","))
  return useMemo(() => rows?.map(row => ({ ...row, tamirAssignedAdmin: badges?.includes(row.id) })), [rows, badges])
}

export function BadgeEmail({ active, children }: { active?: boolean; children: ReactNode }) {
  if (!active) return <>{children}</>
  return <span className="inline-flex max-w-full items-center gap-x-2">
    <span className="min-w-0 truncate">{children}</span>
    <Badge size="2xsmall" color="blue" className="shrink-0" data-testid="assigned-admin-badge">admin</Badge>
  </span>
}

export function DetailEmail({ kind, record }: { kind: Kind; record: RecordWithId & { email: string } }) {
  const badges = useBadges(kind, record.id)
  return <BadgeEmail active={badges?.includes(record.id)}>{record.email}</BadgeEmail>
}
