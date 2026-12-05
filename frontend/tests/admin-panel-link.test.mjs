import test from 'node:test'
import assert from 'node:assert/strict'
import { hooks, load } from '../test-support/component-harness.mjs'

test('the public header shows the environment-specific staff link only after a positive check', async () => {
  const h = hooks()
  const auth = { customer: null, isReady: true, isMutating: false }
  const calls = []
  let response = { visible: true }
  const { AdminPanelLink } = load('frontend/src/components/auth/AdminPanelLink.tsx', {
    react: h.react,
    './AuthProvider': { useAuth: () => auth },
    '@/components/i18n/LocaleProvider': { useLocaleContext: () => ({ t: key => key, locale: "sr" }) },
    '@/lib/medusa': { MEDUSA_BACKEND_URL: 'https://test-api.tamir.rs',
      sdk: { client: { fetch: async (...args) => {
        calls.push(args)
        if (response instanceof Error) throw response
        return response
      } } } },
  })
  assert.equal(AdminPanelLink(), null)
  assert.equal(calls.length, 0)
  auth.customer = { id: 'cus_employee' }
  function render() {
    const child = AdminPanelLink()
    return h.render(() => child.type(child.props))
  }
  assert.equal(render(), null)
  await h.flush()
  const link = render()
  assert.equal(link.props.href, '/admin-entry')
  assert.equal(link.props.target, '_blank')
  for (response of [{ visible: false }, new Error('unavailable')]) {
    auth.customer = { ...auth.customer }
    render()
    await h.flush()
    assert.equal(render(), null)
  }
  auth.isMutating = true
  assert.equal(AdminPanelLink(), null)
  auth.customer = null
  assert.equal(AdminPanelLink(), null)
  for (const [path, options] of calls) {
    assert.equal(path, '/store/customer-admin-link')
    assert.equal(options.cache, 'no-store')
  }
})

for (const scenario of ['assigned', 'shortcut', 'revoked']) {
  test('storefront admin entry: ' + scenario, async () => {
    const h = hooks()
    const redirects = [], exchanges = []
    const { AdminEntry } = load('frontend/src/components/auth/AdminEntry.tsx', {
      react: h.react,
      '@/components/i18n/LocaleProvider': { useLocaleContext: () => ({ locale: 'en', t: key => key }) },
      '@/lib/medusa': {
        MEDUSA_BACKEND_URL: 'https://test-api.tamir.rs',
        sdk: { client: { fetch: async (path, options) => {
          assert.equal(path, '/store/customer-admin-link')
          assert.equal(options.method, 'POST')
          return scenario === 'shortcut' ? { mode: 'shortcut' } : { mode: 'admin', code: 'temporary' }
        } } },
      },
    }, {
      AbortController,
      window: { location: { replace: url => redirects.push(url) } },
      fetch: async (url, options) => {
        exchanges.push(url.href)
        assert.equal(options.credentials, 'include')
        assert.equal(options.method, 'POST')
        assert.deepEqual(JSON.parse(options.body), { code: 'temporary' })
        return { ok: scenario !== 'revoked', json: async () => ({ ok: true }) }
      },
    })
    h.render(AdminEntry)
    await h.flush()
    assert.deepEqual(exchanges, scenario === 'shortcut' ? [] : ['https://test-api.tamir.rs/store/customer-admin-session'])
    assert.deepEqual(redirects, scenario === 'revoked' ? [] : ['https://test-api.tamir.rs/app/'])
    if (scenario === 'revoked') assert.equal(h.render(AdminEntry).props.children[0].props.children, 'header.adminEntryError')
  })
}
