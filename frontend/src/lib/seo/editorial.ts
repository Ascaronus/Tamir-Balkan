import { createHash } from "node:crypto"
import { editorialData } from "./editorial-data"

// Server only. A renamed or edited Medusa entry must immediately supersede old copy.
export function sourceHash(name: string, description: string) {
  const text = description.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()
  return createHash("sha256").update(name + "\n" + text).digest("hex")
}

export function reviewedCopy(path: string, name: string, description?: string | null) {
  const entry = editorialData[path]
  if (!entry || !description || entry.sourceHash !== sourceHash(name, description)) return undefined
  return entry
}
