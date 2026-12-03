"use client"
import { trackDialogBackdropPress, dismissDialogFromBackdrop } from "@/lib/dialog-backdrop"
import { LanguagePaths } from "@/components/i18n/LanguagePaths"
import type { Locale } from "@/lib/i18n/config"
import { useRef, useState } from "react"
import { useTranslations } from "@/components/i18n/LocaleProvider"
import { ShopHeader } from "./ShopHeader"
import { StoreFooter } from "./StoreFooter"
import { CategoryNavigation, CategoryProvider } from "./CategoryNavigation"
import { DesignIcon } from "./DesignIcon"
import type { HttpTypes } from "@medusajs/types"

export function StoreShell({ children, countryCode, initialCategories, activeCategoryId, languagePaths = {} }: { children: React.ReactNode; countryCode?: "rs"; initialCategories?: HttpTypes.StoreProductCategory[]; activeCategoryId?: string; languagePaths?: Partial<Record<Locale, string>> }) {
  const menu = useRef<HTMLDialogElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const t = useTranslations()
  function openMenu() {
    if (!menu.current) return
    menu.current.showModal()
    setMenuOpen(true)
  }
  return <LanguagePaths.Provider value={languagePaths}><CategoryProvider initialCategories={initialCategories} activeCategoryId={activeCategoryId}>
    <div className="store-shell">
      <ShopHeader countryCode={countryCode} menuOpen={menuOpen} onOpenCatalog={openMenu} />
      <dialog onPointerDown={trackDialogBackdropPress} onClick={event => dismissDialogFromBackdrop(event)} ref={menu} onClose={event => setMenuOpen(event.currentTarget.open)} aria-modal="true" id="store-sidebar" className="navigation-drawer" aria-label={t("header.catalog")}>
        <div className="flex items-center justify-between pb-6"><span className="text-lg font-semibold">{t("header.catalog")}</span><button className="icon-button" type="button" aria-label={t("common.close")} onClick={() => menu.current?.close()}><DesignIcon name="close" /></button></div>
        <CategoryNavigation onNavigate={() => menu.current?.close()} />
      </dialog>
      <main id="main-content" className="store-main">{children}</main>
      <StoreFooter />
    </div>
  </CategoryProvider></LanguagePaths.Provider>
}
