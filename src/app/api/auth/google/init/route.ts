import { generateGoogleAuthUrl } from '@/modules/auth/application/google-auth-service'
import { validateReturnTo } from '@/lib/security/safe-return-to'
import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const returnTo = request.nextUrl.searchParams.get('returnTo')
  const safeReturnTo = validateReturnTo(returnTo)

  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${process.env.NEXT_PUBLIC_APP_URL || 'https://zooma-one.vercel.app'}/api/auth/google/callback`

  try {
    const { url } = await generateGoogleAuthUrl({
      redirectUri,
      returnPath: safeReturnTo || undefined
    })

    return NextResponse.redirect(url)
  } catch (error: unknown) {
    const correlationId = crypto.randomUUID()
    const errMessage = error instanceof Error ? error.message : String(error)
    const status = errMessage.includes('PRODUCTION_CONFIGURATION_ERROR') || errMessage.includes('RATE_LIMIT_PROVIDER_ERROR') ? 503 : 500
    
    let safeCategory = 'INTERNAL_ERROR'
    if (errMessage.includes('PRODUCTION_CONFIGURATION_ERROR')) safeCategory = 'GOOGLE_CONFIGURATION_ERROR'
    if (errMessage.includes('RATE_LIMIT_PROVIDER_ERROR')) safeCategory = 'RATE_LIMIT_PROVIDER_ERROR'
    if (errMessage.includes('OIDC_TRANSACTION')) safeCategory = 'OIDC_TRANSACTION_STORAGE_ERROR'

    console.error(`[Server Diagnostic] [CorrelationID: ${correlationId}] Route: /api/auth/google/init, Operation: initGoogleAuth, ErrorCategory: ${safeCategory}, Error: ${errMessage}, Timestamp: ${new Date().toISOString()}`)
    return NextResponse.json({ error: 'Failed to initiate Google authentication.', code: safeCategory, correlationId }, { status })
  }
}
