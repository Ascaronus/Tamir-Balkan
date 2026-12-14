import { StoreShell } from "@/components/store/StoreShell"
import { AdminEntry } from "@/components/auth/AdminEntry"

export const metadata = { robots: { index: false, follow: false } }
export default function AdminEntryPage() {
  return <StoreShell><AdminEntry /></StoreShell>
}
