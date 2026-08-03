import { verifyGoogleCallback, processGoogleLogin } from '@/modules/auth/application/google-auth-service'
import { resolvePostLoginDestination } from '@/modules/auth/application/post-login-redirect'
import { createSession } from '@/modules/auth/infrastructure/session'
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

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

  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${process.env.NEXT_PUBLIC_APP_URL || 'https://zooma-one.vercel.app'}/api/auth/google/callback`

  try {
    const { identity, returnPath } = await verifyGoogleCallback({
      code,
      state,
      redirectUri
    })

    const user = await processGoogleLogin(identity.providerSubject, identity.email)

    await createSession(user.id)
    const destination = await resolvePostLoginDestination(user.id, returnPath)

    return NextResponse.redirect(new URL(destination, request.url))
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error('Google Auth Callback Error:', message)
    if (message.includes('OIDC_NO_ACCOUNT_FOUND_REQUIRES_REGISTRATION') || message.includes('OIDC_EMAIL_EXISTS_REQUIRES_LINKING')) {
      return NextResponse.redirect(new URL('/register?error=google_requires_registration', request.url))
    }
    return NextResponse.redirect(new URL('/login?error=google_auth_failed', request.url))
  }
}
