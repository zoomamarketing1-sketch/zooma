import { describe, it, expect } from 'vitest'
import { getSafeWorkspaceReturnPath } from '../src/lib/security/safe-workspace-return-path'

describe('safe-workspace-return-path', () => {
  it('returns default path if returnTo is null', () => {
    expect(getSafeWorkspaceReturnPath('ADMIN', null)).toBe('/admin')
  })

  it('allows exact default path', () => {
    expect(getSafeWorkspaceReturnPath('ADMIN', '/admin')).toBe('/admin')
  })

  it('allows subpaths', () => {
    expect(getSafeWorkspaceReturnPath('ADMIN', '/admin/settings')).toBe('/admin/settings')
    expect(getSafeWorkspaceReturnPath('CLIENT', '/portal/invoices?id=123')).toBe('/portal/invoices?id=123')
  })

  it('blocks absolute URLs', () => {
    expect(getSafeWorkspaceReturnPath('ADMIN', 'https://evil.com/admin')).toBe('/admin')
    expect(getSafeWorkspaceReturnPath('ADMIN', 'http://evil.com')).toBe('/admin')
  })

  it('blocks protocol-relative URLs', () => {
    expect(getSafeWorkspaceReturnPath('ADMIN', '//evil.com')).toBe('/admin')
    expect(getSafeWorkspaceReturnPath('ADMIN', '//evil.com/admin')).toBe('/admin')
    expect(getSafeWorkspaceReturnPath('ADMIN', '\\\\evil.com')).toBe('/admin')
  })

  it('blocks path traversal or mismatched workspaces', () => {
    expect(getSafeWorkspaceReturnPath('ADMIN', '/portal')).toBe('/admin')
    expect(getSafeWorkspaceReturnPath('STAFF', '/admin')).toBe('/staff')
    expect(getSafeWorkspaceReturnPath('ADMIN', '/admin../evil')).toBe('/admin')
  })

  it('handles tricky characters', () => {
    expect(getSafeWorkspaceReturnPath('ADMIN', '/admin/\\evil.com')).toBe('/admin//evil.com')
    expect(getSafeWorkspaceReturnPath('ADMIN', '/admin/%0D%0A')).toBe('/admin/%0D%0A')
  })
})
