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
    return NextResponse.redirect(new URL('/login?error=GoogleAuthFailed', request.url))
  }

  if (!code || !state) {
    return NextResponse.redirect(new URL('/login?error=GoogleAuthFailed', request.url))
  }

  // Token exchange & transaction consumption wrapped in try/catch
  let verification
  try {
    verification = await verifyGoogleCallback({
      code,
      state
    })
  } catch (err: any) {
    console.error('Google Callback Token Exchange / Transaction Consumption Failed:', err.message || err)
    return NextResponse.redirect(new URL('/login?error=GoogleAuthFailed', request.url))
  }

  // Login processing and session creation
  try {
    const { identity, returnPath } = verification

    const user = await processGoogleLogin(identity.providerSubject, identity.email)

    await createSession(user.id)
    const destination = await resolvePostLoginDestination(user.id, returnPath)

    return NextResponse.redirect(new URL(destination, request.url))
  } catch (error: any) {
    const message = error instanceof Error ? error.message : String(error)
    console.error('Google Auth Login Processing Failed:', message)
    
    if (message.includes('OIDC_NO_ACCOUNT_FOUND_REQUIRES_REGISTRATION') || message.includes('OIDC_EMAIL_EXISTS_REQUIRES_LINKING')) {
      return NextResponse.redirect(new URL('/register?error=google_requires_registration', request.url))
    }
    
    return NextResponse.redirect(new URL('/login?error=GoogleAuthFailed', request.url))
  }
}
