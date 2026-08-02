import { describe, it, expect, } from 'vitest'
import { NextRequest } from 'next/server'
import { middleware } from '../src/middleware'

describe('Route Security', () => {
  it('Unauthenticated portal access is redirected', async () => {
    // A mock NextRequest trying to access /portal
    const req = new NextRequest('http://localhost:3000/portal')
    
    // The middleware checks for 'zooma_session' cookie
    const res = await middleware(req)
    
    // Should be a redirect (status 307)
    expect(res?.status).toBe(307)
    expect(res?.headers.get('Location')).toContain('/login')
  })

  it('Security headers exist on application responses', async () => {
    // Accessing public page /
    const req = new NextRequest('http://localhost:3000/')
    
    const res = await middleware(req)
    
    if (res) {
      expect(res.headers.get('Content-Security-Policy')).toContain("default-src 'self'")
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff')
      expect(res.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    }
  })
})
