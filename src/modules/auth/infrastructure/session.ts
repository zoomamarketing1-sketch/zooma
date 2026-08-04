import { cookies } from 'next/headers'
import { createHash, randomBytes } from 'crypto'
import { prisma } from '@/lib/db/prisma'

const SESSION_EXPIRATION_DAYS = 7

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export async function createSession(userId: string) {
  const rawToken = randomBytes(32).toString('base64url')
  const hashedToken = hashToken(rawToken)
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * SESSION_EXPIRATION_DAYS)

  await prisma.session.create({
    data: {
      id: hashedToken,
      userId,
      expiresAt,
    },
  })

  const cookieStore = await cookies()
  cookieStore.set(process.env.NODE_ENV === 'production' ? '__Host-zooma_session' : 'zooma_session', rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  })

  return rawToken
}

export async function validateSession() {
  const cookieStore = await cookies()
  const rawToken = cookieStore.get('__Host-zooma_session')?.value || cookieStore.get('zooma_session')?.value

  if (!rawToken) return null

  const hashedToken = hashToken(rawToken)
  const session = await prisma.session.findUnique({
    where: { id: hashedToken },
    include: { user: true },
  })

  if (!session || session.expiresAt < new Date()) {
    return null
  }

  // Optionally extend session/update lastUsedAt asynchronously here
  // (Omitted for brevity in Phase 1 basic auth flow)

  return { user: session.user, session }
}

export async function invalidateSession() {
  const cookieStore = await cookies()
  const rawToken = cookieStore.get('__Host-zooma_session')?.value || cookieStore.get('zooma_session')?.value

  if (rawToken) {
    const hashedToken = hashToken(rawToken)
    await prisma.session.deleteMany({
      where: { id: hashedToken },
    })
  }

  cookieStore.delete('__Host-zooma_session')
  cookieStore.delete('zooma_session')
}

export async function invalidateAllUserSessions(userId: string) {
  await prisma.session.deleteMany({
    where: { userId },
  })
}
