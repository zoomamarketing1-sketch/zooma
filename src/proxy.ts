import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

async function checkOptimisticEdgeBlock(ip: string): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return false // Fail open if no upstash config in Edge
  
  try {
    const res = await fetch(`${url}/get/edge_block:${ip}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) return false
    const data = await res.json()
    return !!data.result
  } catch {
    return false // Fail open on error
  }
}

export async function proxy(request: NextRequest) {
  // CSP compatible with Next.js 16 — allows static chunks and inline styles
  const cspHeader = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data: https:",
    "font-src 'self' data:",
    "connect-src 'self' https:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')

  // Optimistic Edge Block check
  const ip = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
  if (ip !== 'unknown') {
    const isBlocked = await checkOptimisticEdgeBlock(ip)
    if (isBlocked) {
      return new NextResponse('Access Denied by Edge Firewall', { status: 403 })
    }
  }

  const response = NextResponse.next()

  // Security Headers
  response.headers.set('Content-Security-Policy', cspHeader)
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload')
  }

  // Basic Routing Gating (Presence of session cookie only, validation happens in Server Actions/Route Handlers)
  const hasSession = request.cookies.has('zooma_session')
  const pathname = request.nextUrl.pathname

  if (pathname.startsWith('/api/internal/cron/')) {
    const authHeader = request.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return NextResponse.next()
  }

  const isProtectedPath = pathname.startsWith('/portal') || pathname.startsWith('/admin') || pathname.startsWith('/sales') || pathname.startsWith('/staff')
  
  if (isProtectedPath && !hasSession) {
    const redirectRes = NextResponse.redirect(new URL('/login', request.url))
    redirectRes.headers.set('Cache-Control', 'private, no-cache, no-store, must-revalidate')
    return redirectRes
  }

  if (pathname === '/login' && hasSession) {
    const redirectRes = NextResponse.redirect(new URL('/portal', request.url))
    redirectRes.headers.set('Cache-Control', 'private, no-cache, no-store, must-revalidate')
    return redirectRes
  }

  // Caching for protected routes
  if (isProtectedPath) {
    response.headers.set('Cache-Control', 'private, no-cache, no-store, must-revalidate')
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
    '/api/internal/cron/:path*'
  ],
}
