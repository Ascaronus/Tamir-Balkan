import { createContext, useContext, useEffect, useRef, type ReactNode } from "react"
import { isAppointed } from "../../utils/staff-access-policy"
import { visitPath } from "../../utils/staff-pages"

const StaffRole = createContext("")
export const useStaffViewer = () => useContext(StaffRole)
export const useAppointedStaff = () => isAppointed(useStaffViewer())

export function StaffBoundary({ id, path, children }: { id: string; path: string; children: ReactNode }) {
  const previous = useRef("")
  useEffect(() => {
    const page = visitPath(path)
    const key = id + ":" + path
    if (!isAppointed(id) || !page || previous.current === key) return
    previous.current = key
    void fetch("/admin/staff-activity/visits", {
      method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page }),
    }).then(r => {
      if (r.ok) window.dispatchEvent(new Event("tamir:visit-recorded"))
    }).catch(() => { /* Navigation remains available when offline. */ })
  }, [id, path])
  return <StaffRole.Provider value={id}>{children}</StaffRole.Provider>
}
