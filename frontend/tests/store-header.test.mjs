import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createTranslator } from '../src/lib/i18n/translator.ts'
import { find, hooks, load } from '../test-support/component-harness.mjs'

function collect(node, matches, found = []) {
  if (Array.isArray(node)) {
    for (const child of node) collect(child, matches, found)
  } else if (node && typeof node === 'object') {
    if (matches(node)) found.push(node)
    collect(typeof node.type === 'function' ? node.type(node.props) : node.props.children, matches, found)
  }
  return found
}

function loadHeader(messages, usePathname) {
  return load('frontend/src/components/store/ShopHeader.tsx', {
    'next/navigation': { usePathname },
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
}

for (const [locale, label, routes] of [
  ['sr', 'Kontaktirajte nas', ['/rs', '/rs/catalog/kape', '/rs/products/kapa', '/rs/korpa', '/rs/nalog', '/privacy']],
  ['en', 'Contact us', ['/en', '/en/catalog/hats', '/en/products/hat', '/en/checkout', '/en/account', '/en/terms']],
]) {
  test(`TB-75: ${locale} header keeps the same contact links on internal routes`, () => {
    const messages = JSON.parse(readFileSync(new URL(`../src/messages/${locale}.json`, import.meta.url), 'utf8'))
    let pathname
    const { ShopHeader } = loadHeader(messages, () => pathname)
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

test('Mobile catalog accepts the first click only once the dialog is attached', () => {
  const messages = JSON.parse(readFileSync(new URL('../src/messages/sr.json', import.meta.url), 'utf8'))
  const { ShopHeader } = loadHeader(messages, () => '/rs')
  const { react, render } = hooks()
  const { StoreShell } = load('frontend/src/components/store/StoreShell.tsx', {
    react,
    '@/lib/dialog-backdrop': {},
    '@/components/i18n/LanguagePaths': { LanguagePaths: { Provider: 'Provider' } },
    '@/components/i18n/LocaleProvider': { useTranslations: () => createTranslator(messages) },
    './ShopHeader': { ShopHeader },
    './StoreFooter': { StoreFooter: 'StoreFooter' },
    './CategoryNavigation': { CategoryProvider: 'CategoryProvider', CategoryNavigation: 'CategoryNavigation' },
    './DesignIcon': { DesignIcon: 'DesignIcon' },
  })
  function view() {
    const tree = render(() => StoreShell({ children: null }))
    const header = ShopHeader(find(tree, node => node.type === ShopHeader).props)
    const button = find(header, node => node.props['aria-controls'] === 'store-sidebar')
    return { button: button.props, dialog: find(tree, node => node.type === 'dialog').props }
  }
  const initial = view()
  assert.equal(initial.button.disabled, true)
  assert.equal(initial.button['aria-expanded'], false)
  let opens = 0
  initial.dialog.ref({ showModal() { opens++ } })
  const ready = view()
  assert.equal(ready.button.disabled, false)
  ready.button.onClick()
  assert.equal(opens, 1)
  assert.equal(view().button['aria-expanded'], true)
  view().dialog.onClose({ currentTarget: { open: false } })
  assert.equal(view().button['aria-expanded'], false)
  view().dialog.ref(null)
  assert.equal(view().button.disabled, true)
})
