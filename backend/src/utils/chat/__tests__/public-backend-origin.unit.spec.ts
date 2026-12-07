import { publicBackendOrigin } from '../public-backend-origin'

describe('publicBackendOrigin', () => {
  it('keeps the explicitly configured deployment origin', () => {
    expect(publicBackendOrigin('https://test-api.tamir.rs/')).toBe('https://test-api.tamir.rs')
    expect(publicBackendOrigin('https://api.tamir.rs')).toBe('https://api.tamir.rs')
  })
  it.each(['', 'invalid', 'https://test-api.tamir.rs/path', 'https://user@example.com'])(
    'rejects unusable origins without selecting the production backend', value => {
      expect(publicBackendOrigin(value)).toBeNull()
    },
  )
})
