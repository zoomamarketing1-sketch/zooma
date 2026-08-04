import { generateGoogleAuthUrl } from '@/modules/auth/application/google-auth-service'
import { validateReturnTo } from '@/lib/security/safe-return-to'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const returnTo = request.nextUrl.searchParams.get('returnTo')
  const safeReturnTo = validateReturnTo(returnTo)

  try {
    const { url } = await generateGoogleAuthUrl({
      returnPath: safeReturnTo || undefined
    })

    return NextResponse.redirect(url)
  } catch (error: any) {
    const correlationId = crypto.randomUUID()
    console.error(`[Google-Init] Error [${correlationId}]:`, error)
    
    // Default error
    let status = 500

    if (error.code) {
      const code = error.code
      if (code === 'GOOGLE_AUTH_DISABLED' || code === 'GOOGLE_CONFIGURATION_ERROR' || code === 'RATE_LIMIT_CONFIGURATION_ERROR') {
        status = 503
      } else if (code === 'RATE_LIMIT_PROVIDER_ERROR' || code === 'OIDC_TRANSACTION_STORAGE_ERROR' || code === 'DATABASE_UNAVAILABLE') {
        status = 502 // Bad gateway / provider down
      }
    }

    const redirectUrl = new URL('/login', request.nextUrl.origin)
    redirectUrl.searchParams.set('error', 'Authentication failed')
    redirectUrl.searchParams.set('correlationId', correlationId)
    
    return NextResponse.redirect(redirectUrl)
  }
}
