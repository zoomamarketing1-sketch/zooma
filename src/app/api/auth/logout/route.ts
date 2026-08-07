import { NextRequest, NextResponse } from 'next/server'
import { invalidateSession } from '@/modules/auth/infrastructure/session'

export async function POST(request: NextRequest) {
  await invalidateSession()
  
  const response = NextResponse.redirect(new URL('/', request.url), { status: 302 })
  // Clear the cookies explicitly to be safe
  response.cookies.delete('__Host-zooma_session')
  response.cookies.delete('zooma_session')
  return response
}
