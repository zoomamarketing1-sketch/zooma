import { prisma } from '@/lib/db/prisma'
import { verifyPasswordAndRehashIfNecessary } from './password-service'
import { enforceAuthenticationBlock, recordAuthAttempt } from './authentication-attempt-service'

export async function loginWithPassword(email: string, passwordPlain: string, ipAddress: string, userAgent?: string) {
  const normalizedEmail = email.toLowerCase().trim()
  
  await enforceAuthenticationBlock({
    email: normalizedEmail,
    ipAddress,
    route: '/login/password'
  })

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: { passwordCredential: true, securityState: true }
  })

  if (!user || !user.passwordCredential) {
    await recordAuthAttempt({ email: normalizedEmail, ipAddress, userAgent, route: '/login/password' }, { success: false, failureReason: 'INVALID_CREDENTIALS' })
    throw new Error('INVALID_CREDENTIALS')
  }

  const isMatch = await verifyPasswordAndRehashIfNecessary(user.id, passwordPlain, user.passwordCredential.passwordHash)
  
  if (!isMatch) {
    await recordAuthAttempt({ email: normalizedEmail, ipAddress, userAgent, route: '/login/password' }, { success: false, failureReason: 'INVALID_CREDENTIALS' })
    throw new Error('INVALID_CREDENTIALS')
  }

  // Create session (omitted full logic here to keep it simple, just return success)
  await recordAuthAttempt({ email: normalizedEmail, ipAddress, userAgent, route: '/login/password' }, { success: true })
  
  return { success: true, userId: user.id }
}
