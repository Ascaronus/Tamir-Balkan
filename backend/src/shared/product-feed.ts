export type Settings = {
  keyId?: string
  minutes: number
  excludedProducts: string[]
  excludedCategories: string[]
  googleCategories: Record<string, string>
}
export type Entry = {
  id: string
  product: string
  sku: string
  name: string
  link: string
  image?: string
  price?: string
  sale?: string
  stock?: string
  error?: string
  warnings: string[]
  xml?: string
}
export type Report = {
  rows: Entry[]
  categories: Record<string, string>
  models: number
  total: number
  available: number
  soldOut: number
  backorder: number
  excluded: number
  warning?: string
  diff: { added: string[]; removed: string[]; changed: string[] }
}
export type FeedDashboard = {
  write: boolean
  channels: { id: string; title: string }[]
  url: string
  paused: boolean
  revision: number
  settings: Settings
  active: string | null
  updated: string | null
  next: string | null
  report: Report | null
  attempt: Report | null
  error: string | null
  pending: number
  retries: string[]
  versions: { id: string; created: string; total: number }[]
  log: {
    id: string
    at: string
    actor: string
    action: string
    message: string
    exclusions?: { sku: string; reason: string }[]
  }[]
}
