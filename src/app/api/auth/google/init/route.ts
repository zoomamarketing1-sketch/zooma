import { prisma } from '@/lib/db/prisma'
import { ServerEnv } from '@/lib/env/server-env'
import { validateReturnTo } from '@/lib/security/safe-return-to'
import crypto from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

function generateRandomString(size: number): string {
  return crypto.randomBytes(size).toString('base64url')
}

function generateCodeChallenge(verifier: string): string {
  return crypto.createHash('sha256').update(verifier).digest('base64url')
}

export async function GET(request: NextRequest) {
  const returnTo = request.nextUrl.searchParams.get('returnTo')
  const safeReturnTo = validateReturnTo(returnTo)

  try {
    const clientId = ServerEnv.GOOGLE_CLIENT_ID
    const clientSecret = ServerEnv.GOOGLE_CLIENT_SECRET
    const redirectUri = ServerEnv.GOOGLE_REDIRECT_URI

    if (!clientId || !clientSecret || !redirectUri) {
      throw new Error('Missing Google OIDC configuration')
    }

    const state = generateRandomString(32)
    const nonce = generateRandomString(32)
    const codeVerifier = generateRandomString(32)
    const codeChallenge = generateCodeChallenge(codeVerifier)
    const stateDigest = crypto.createHash('sha256').update(state).digest('hex')

    const transactionId = crypto.randomUUID()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

    // Save transaction to DB
    await prisma.oidcLoginTransaction.create({
      data: {
        id: transactionId,
        provider: 'google',
        stateDigest,
        nonce,
        codeVerifier,
        returnPath: safeReturnTo || undefined,
        expiresAt,
      }
    })

    // Construct the Google authorization URL exactly as requested
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth')
    authUrl.searchParams.set('client_id', clientId)
    authUrl.searchParams.set('redirect_uri', redirectUri)
    authUrl.searchParams.set('response_type', 'code')
    authUrl.searchParams.set('scope', 'openid email profile')
    authUrl.searchParams.set('state', state)
    authUrl.searchParams.set('nonce', nonce)
    authUrl.searchParams.set('code_challenge', codeChallenge)
    authUrl.searchParams.set('code_challenge_method', 'S256')
    authUrl.searchParams.set('access_type', 'offline')
    authUrl.searchParams.set('include_granted_scopes', 'true')

    // Call redirect() to send the user to Google
    redirect(authUrl.toString())
  } catch (error: any) {
    if (error && error.digest && error.digest.startsWith('NEXT_REDIRECT')) {
      throw error
    }

    const correlationId = crypto.randomUUID()
    console.error(`[Google-Init] Error [${correlationId}]:`, error)

    const redirectUrl = new URL('/login', request.nextUrl.origin)
    redirectUrl.searchParams.set('error', 'GoogleAuthFailed')
    redirectUrl.searchParams.set('correlationId', correlationId)
    
    return NextResponse.redirect(redirectUrl)
  }
}
