import { validateReturnTo } from './safe-return-to'

describe('validateReturnTo', () => {
  it('returns null for empty or null input', () => {
    expect(validateReturnTo(null)).toBeNull()
    expect(validateReturnTo('')).toBeNull()
  })

  it('allows valid internal paths', () => {
    expect(validateReturnTo('/portal')).toBe('/portal')
    expect(validateReturnTo('/admin')).toBe('/admin')
    expect(validateReturnTo('/sales')).toBe('/sales')
    expect(validateReturnTo('/staff')).toBe('/staff')
    expect(validateReturnTo('/portal/dashboard')).toBe('/portal/dashboard')
    expect(validateReturnTo('/admin/users?sort=desc')).toBe('/admin/users?sort=desc')
  })

  it('rejects paths that do not start with a slash', () => {
    expect(validateReturnTo('portal')).toBeNull()
    expect(validateReturnTo('admin/dashboard')).toBeNull()
    expect(validateReturnTo('https://example.com/portal')).toBeNull()
  })

  it('rejects protocol-relative URLs', () => {
    expect(validateReturnTo('//evil.com/portal')).toBeNull()
    expect(validateReturnTo('///evil.com')).toBeNull()
  })

  it('rejects absolute URLs (scheme specified)', () => {
    expect(validateReturnTo('http://evil.com')).toBeNull()
    expect(validateReturnTo('javascript:alert(1)')).toBeNull()
    expect(validateReturnTo('data:text/html,<script>alert(1)</script>')).toBeNull()
  })

  it('rejects non-allowlisted base paths', () => {
    expect(validateReturnTo('/api/auth/callback')).toBeNull()
    expect(validateReturnTo('/login')).toBeNull()
    expect(validateReturnTo('/forbidden')).toBeNull()
    expect(validateReturnTo('/settings')).toBeNull()
  })

  it('rejects paths with control characters', () => {
    expect(validateReturnTo('/portal\x00')).toBeNull()
    expect(validateReturnTo('/admin\n/evil')).toBeNull()
    expect(validateReturnTo('/staff\r')).toBeNull()
    expect(validateReturnTo('/sales\t')).toBeNull()
  })
})
