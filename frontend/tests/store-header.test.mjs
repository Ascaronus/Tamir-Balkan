import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createTranslator } from '../src/lib/i18n/translator.ts'
import { load } from '../test-support/component-harness.mjs'

function collect(node, matches, found = []) {
  if (Array.isArray(node)) {
    for (const child of node) collect(child, matches, found)
  } else if (node && typeof node === 'object') {
    if (matches(node)) found.push(node)
    collect(typeof node.type === 'function' ? node.type(node.props) : node.props.children, matches, found)
  }
  return found
}

for (const [locale, label, routes] of [
  ['sr', 'Kontaktirajte nas', ['/rs', '/rs/catalog/kape', '/rs/products/kapa', '/rs/korpa', '/rs/nalog', '/privacy']],
  ['en', 'Contact us', ['/en', '/en/catalog/hats', '/en/products/hat', '/en/checkout', '/en/account', '/en/terms']],
]) {
  test(`TB-75: ${locale} header keeps the same contact links on internal routes`, () => {
    const messages = JSON.parse(readFileSync(new URL(`../src/messages/${locale}.json`, import.meta.url), 'utf8'))
    let pathname
    const { ShopHeader } = load('frontend/src/components/store/ShopHeader.tsx', {
      'next/navigation': { usePathname: () => pathname },
      'next/image': { default: 'img' },
      '@/components/i18n/LocaleProvider': { useTranslations: () => createTranslator(messages) },
      '@/components/i18n/LocalizedLink': { default: 'Link' },
      '@/components/i18n/LanguageSwitcher': { LanguageSwitcher: 'LanguageSwitcher' },
      '@/components/auth/AdminPanelLink': { AdminPanelLink: 'AdminPanelLink' },
      '@/components/auth/HeaderAccount': { HeaderAccount: 'HeaderAccount' },
      '@/components/cart/CartPreview': { CartPreview: 'CartPreview' },
      '@/components/wishlist/WishlistLink': { WishlistLink: 'WishlistLink' },
      './CategoryNavigation': { CategoryNavigation: 'CategoryNavigation' },
      './DesignIcon': { DesignIcon: 'DesignIcon' },
    })
    for (pathname of routes) {
      const header = ShopHeader({ onOpenCatalog() {} })
      const blocks = collect(header, node => node.props.className === 'header-contacts')
      assert.equal(blocks.length, 1, pathname)
      assert.equal(blocks[0].props.children[0].props.children, label, pathname)
      const links = collect(blocks[0], node => node.type === 'a')
      assert.deepEqual(links.map(link => link.props.href), [
        'tel:+381638854907', 'viber://chat?number=%2B381638854907',
        'https://wa.me/381638854907', 'https://t.me/giper_srb',
      ], pathname)
    }
  })
}
