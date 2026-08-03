import { verifyGoogleCallback, processGoogleLogin } from '@/modules/auth/application/google-auth-service'
import { resolvePostLoginDestination } from '@/modules/auth/application/post-login-redirect'
import { createSession } from '@/modules/auth/infrastructure/session'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  const state = request.nextUrl.searchParams.get('state')
  const error = request.nextUrl.searchParams.get('error')

  if (error) {
    return NextResponse.redirect(new URL('/login?error=google_auth_failed', request.url))
  }

  if (!code || !state) {
    return NextResponse.redirect(new URL('/login?error=missing_params', request.url))
  }

  try {
    const { identity, returnPath } = await verifyGoogleCallback({
      code,
      state
    })

    const user = await processGoogleLogin(identity.providerSubject, identity.email)

    await createSession(user.id)
    const destination = await resolvePostLoginDestination(user.id, returnPath)

    return NextResponse.redirect(new URL(destination, request.url))
  } catch (error: any) {
    const message = error instanceof Error ? error.message : String(error)
    const code = error.code
    console.error('Google Auth Callback Error:', message, code)
    
    if (message.includes('OIDC_NO_ACCOUNT_FOUND_REQUIRES_REGISTRATION') || message.includes('OIDC_EMAIL_EXISTS_REQUIRES_LINKING')) {
      return NextResponse.redirect(new URL('/register?error=google_requires_registration', request.url))
    }
    
    if (code === 'DATABASE_UNAVAILABLE' || code === 'RATE_LIMIT_PROVIDER_ERROR') {
      return NextResponse.redirect(new URL('/login?error=service_unavailable', request.url))
    }

    return NextResponse.redirect(new URL('/login?error=google_auth_failed', request.url))
  }
}
