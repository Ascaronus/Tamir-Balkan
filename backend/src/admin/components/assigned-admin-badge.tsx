import { Badge } from "@medusajs/ui"
import { createContext, useContext, useEffect, type ReactNode } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"

import { useAppointedStaff, useStaffViewer } from "./staff-role"

type Kind = "customers" | "users"
type BadgeMode = "admin" | "shortcut"
type RecordWithId = { id: string }

const Rows = createContext<Map<string, BadgeMode> | undefined>(undefined)

function useBadges(kind: Kind, ids: string) {
  const viewer = useStaffViewer()
  const limited = useAppointedStaff()
  const client = useQueryClient()
  useEffect(() => {
    const refresh = () => { void client.invalidateQueries({ queryKey: ["staff-badges", viewer] }) }
    window.addEventListener("tamir:staff-access-changed", refresh)
    const channel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("tamir-staff-access")
    channel?.addEventListener("message", refresh)
    return () => {
      window.removeEventListener("tamir:staff-access-changed", refresh)
      channel?.close()
    }
  }, [client, viewer])
  const enabled = Boolean(viewer && ids && !limited)
  const result = useQuery({
    queryKey: ["staff-badges", viewer, kind, ids],
    enabled, staleTime: 0, refetchOnMount: "always", retry: 2,
    queryFn: async ({ signal }) => {
      const response = await fetch("/admin/assigned-admin-badges?" + new URLSearchParams({ kind, ids }), {
        credentials: "same-origin", cache: "no-store", signal,
      })
      if (!response.ok) throw Error("Не удалось загрузить права")
      const data: { ids: string[]; linked_ids: string[] } = await response.json()
      const modes = new Map<string, BadgeMode>()
      for (const id of data.ids) modes.set(id, "admin")
      for (const id of data.linked_ids) modes.set(id, "shortcut")
      return modes
    },
  })
  return enabled ? result.data : undefined
}

export function BadgeScope({ kind, rows, children }: { kind: Kind; rows?: RecordWithId[]; children: ReactNode }) {
  const badges = useBadges(kind, (rows ?? []).map(row => row.id).join(","))
  return <Rows.Provider value={badges}>{children}</Rows.Provider>
}

export function BadgeEmail({ id, mode: explicit, children }: { id?: string; mode?: BadgeMode; children: ReactNode }) {
  const rows = useContext(Rows)
  const mode = id ? rows?.get(id) : explicit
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
