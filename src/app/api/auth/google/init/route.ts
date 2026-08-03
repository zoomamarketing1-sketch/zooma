import { generateGoogleAuthUrl } from '@/modules/auth/application/google-auth-service'
import { validateReturnTo } from '@/lib/security/safe-return-to'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const returnTo = request.nextUrl.searchParams.get('returnTo')
  const safeReturnTo = validateReturnTo(returnTo)

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin
  const redirectUri = `${baseUrl}/api/auth/google/callback`

  try {
    const { url } = await generateGoogleAuthUrl({
      redirectUri,
      returnPath: safeReturnTo || undefined
    })

    return NextResponse.redirect(url)
  } catch (error) {
    console.error('Google Auth Init Error:', error)
    return NextResponse.json({ error: 'Failed to initiate Google authentication.' }, { status: 500 })
  }
}
