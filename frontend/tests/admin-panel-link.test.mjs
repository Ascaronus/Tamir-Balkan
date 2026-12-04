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
    '@/components/i18n/LocaleProvider': { useTranslations: () => key => key },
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
  assert.equal(link.props.href, 'https://test-api.tamir.rs/app/')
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
