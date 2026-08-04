import { describe, it, expect, } from 'vitest'
import { NextRequest } from 'next/server'
import { proxy } from '../src/proxy'

describe('Route Security', () => {
  it('Unauthenticated portal access is redirected', async () => {
    // A mock NextRequest trying to access /portal
    const req = new NextRequest('http://localhost:3000/portal')
    
    // The middleware checks for 'zooma_session' cookie
    const res = await proxy(req)
    
    // Should be a redirect (status 307)
    expect(res?.status).toBe(307)
    expect(res?.headers.get('Location')).toContain('/login')
  })

  it('Explicit PUBLIC_AUTH_ROUTES matching allows unauthenticated access', async () => {
    const publicRoutes = ['/login', '/admin/login', '/staff/login', '/sales/login', '/mfa']
    
    for (const route of publicRoutes) {
      const req = new NextRequest(`http://localhost:3000${route}`)
      const res = await proxy(req)
      // Since it's public and there's no session, it shouldn't redirect
      // Wait, next() returns a NextResponse with status 200 theoretically, or undefined if mocked
      expect(res?.status).not.toBe(307)
      expect(res?.status).not.toBe(308)
    }
  })

  it('No redirect loops on auth routes if authenticated', async () => {
    // If authenticated and visiting an auth route, it redirects to the workspace
    // Let's test /admin/login redirects to /admin
    const req = new NextRequest('http://localhost:3000/admin/login')
    req.cookies.set('zooma_session', 'mock-session')
    
    const res = await proxy(req)
    expect(res?.status).toBe(307)
    expect(res?.headers.get('Location')).toContain('/admin')
  })

  it('Unauthenticated workspace accesses are routed to their respective logins', async () => {
    const scenarios = [
      { path: '/portal', expectedLogin: '/login' },
      { path: '/admin/dashboard', expectedLogin: '/admin/login' },
      { path: '/staff/tasks', expectedLogin: '/staff/login' },
      { path: '/sales/deals', expectedLogin: '/sales/login' },
    ]

    for (const s of scenarios) {
      const req = new NextRequest(`http://localhost:3000${s.path}`)
      const res = await proxy(req)
      expect(res?.status).toBe(307)
      const loc = res?.headers.get('Location')
      expect(loc).toContain(s.expectedLogin)
    }
  })
})
