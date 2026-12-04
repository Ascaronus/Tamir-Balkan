"use client"

import type { HttpTypes } from "@medusajs/types"
import { useEffect, useState } from "react"
import { useAuth } from "./AuthProvider"
import { useTranslations } from "@/components/i18n/LocaleProvider"
import { MEDUSA_BACKEND_URL, sdk } from "@/lib/medusa"

function LinkedCustomer({ customer }: { customer: HttpTypes.StoreCustomer }) {
  const t = useTranslations()
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    let current = true
    sdk.client.fetch<{ visible: boolean }>("/store/customer-admin-link", { cache: "no-store" })
      .then(result => { if (current) setVisible(result.visible === true) })
      .catch(() => { if (current) setVisible(false) })
    return () => { current = false }
  }, [customer])
  if (!visible) return null
  return <a className="staff-admin-link" href={new URL("/app/", MEDUSA_BACKEND_URL).href}
    target="_blank" rel="noopener noreferrer">{t("header.adminPanel")}</a>
}

export function AdminPanelLink() {
  const { customer, isReady, isMutating } = useAuth()
  return isReady && !isMutating && customer ? <LinkedCustomer key={customer.id} customer={customer} /> : null
}
