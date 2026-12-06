import type { Locale } from "../i18n/config"

const snippetLength = 160

function plainText(source: string): string {
  return source.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
}

/** Use complete sentences when a merchant's description exceeds the snippet budget. */
export function sentenceDescription(source: string, fallback: string): string {
  const text = plainText(source)
  if (!text) return fallback
  if (text.length <= snippetLength) return text

  const endings = [...text.slice(0, snippetLength + 1).matchAll(/[.!?](?=\s)/g)]
  const last = endings.at(-1)
  return last ? text.slice(0, last.index + 1) : fallback
}

export function productMetaDescription(source: string, title: string, locale: Locale): string {
  const text = plainText(source)
  const name = /[.!?]$/.test(title) ? title : title + "."
  const shipping = locale === "en" ? "Delivery across Serbia." : "Dostava širom Srbije."
  const fallback = name + " " + shipping
  if (!/^Model\s*:/i.test(text)) return sentenceDescription(text, fallback)

  // The supplier feed starts with labelled specifications in both languages.
  const material = text.match(/(?:^|\.\s+)(?:Composition|Material|Materijal|Sastav):\s*(.+?)(?:[.!?](?=\s|$)|$)/i)
  if (!material) return fallback
  const label = locale === "en" ? "Composition" : "Sastav"
  return sentenceDescription(name + " " + label + ": " + material[1].trim() + ". " + shipping, fallback)
}
