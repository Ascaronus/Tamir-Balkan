"use client"
import { WishlistLink } from "@/components/wishlist/WishlistLink"
import Image from "next/image"
import Link from "@/components/i18n/LocalizedLink"
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher"
import { useTranslations } from "@/components/i18n/LocaleProvider"
import { CartPreview } from "@/components/cart/CartPreview"
import { AdminPanelLink } from "@/components/auth/AdminPanelLink"
import { HeaderAccount } from "@/components/auth/HeaderAccount"
import { CategoryNavigation } from "./CategoryNavigation"
import { DesignIcon } from "./DesignIcon"

export function ShopHeader({ onOpenCatalog, menuOpen = false }: { countryCode?: "rs"; onOpenCatalog: () => void; menuOpen?: boolean }) {
  const t = useTranslations()
  return <header className="shop-header">
    <div className="shop-header-row store-container">
      <div className="header-tools">
        <button type="button" onClick={onOpenCatalog} className="icon-button mobile-menu" aria-label={t("header.catalog")} aria-haspopup="dialog" aria-controls="store-sidebar" aria-expanded={menuOpen}><DesignIcon name="menu" /></button>

      </div>
      <div className="header-brand"><Link href="/" className="brand-link" aria-label={t("header.homeAria")}><Image src="/tamir-logo.png" alt="TAMIR — Collection for men" width={2048} height={1613} sizes="(max-width: 900px) 94px, 120px" className="brand-logo" preload /></Link><AdminPanelLink /></div>
      <div className="header-actions"><div className="header-language"><LanguageSwitcher /></div><WishlistLink /><HeaderAccount /><CartPreview /></div>
    </div>
    <div className="header-categories"><CategoryNavigation horizontal /></div>
  </header>
}
