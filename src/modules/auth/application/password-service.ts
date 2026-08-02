import * as argon2 from 'argon2'
import crypto from 'crypto'
import { prisma } from '@/lib/db/prisma'

const ALGORITHM_VERSION = 1
const DEFAULT_OPTIONS: Record<string, unknown> = {
  type: 2, // argon2id
  memoryCost: 65536, // 64 MB
  timeCost: 3,
  parallelism: 4,
}

function getPepper(): Buffer {
  const pepperHex = process.env.PASSWORD_PEPPER
  if (!pepperHex) {
    if (process.env.NODE_ENV === 'production' || process.env.APP_ENV === 'preview') {
      throw new Error('PRODUCTION_CONFIGURATION_ERROR: PASSWORD_PEPPER is missing.')
    }
    // Fallback for local development only
    return Buffer.from('default_insecure_development_pepper_value_do_not_use_in_prod')
  }
  return Buffer.from(pepperHex, 'hex')
}

// Combine the plaintext password and pepper using HMAC to avoid length extension attacks
function applyPepper(password: string): Buffer {
  if (password.length > 128) {
    throw new Error('Password exceeds maximum allowed length of 128 characters.')
  }
  const domainSeparatedInput = `ZOOMA:PASSWORD-PREHASH:v1:${password}`
  return crypto.createHmac('sha256', getPepper()).update(domainSeparatedInput, 'utf8').digest()
}

export async function hashPassword(password: string): Promise<string> {
  const pepperedPassword = applyPepper(password)
  return argon2.hash(pepperedPassword, DEFAULT_OPTIONS) as unknown as Promise<string>
}

export async function verifyPasswordAndRehashIfNecessary(
  userId: string,
  plainPassword: string,
  storedHash: string
): Promise<boolean> {
  const pepperedPassword = applyPepper(plainPassword)
  const isValid = await argon2.verify(storedHash, pepperedPassword)

  if (!isValid) {
    // Record failed attempt in versioning if needed, but handled at attempt level
    return false
  }

  // Check if rehash is needed
  const needsRehash = argon2.needsRehash(storedHash, DEFAULT_OPTIONS)
  if (needsRehash) {
    const newHash = await argon2.hash(pepperedPassword, DEFAULT_OPTIONS) as unknown as string
    await prisma.passwordCredential.update({
      where: { userId },
      data: {
        passwordHash: newHash,
        algorithmVersion: ALGORITHM_VERSION,
      },
    })
  }

  return true
}

export async function setPassword(userId: string, plainPassword: string): Promise<void> {
  const passwordHash = await hashPassword(plainPassword)
  
  await prisma.passwordCredential.upsert({
    where: { userId },
    update: {
      passwordHash,
      algorithmVersion: ALGORITHM_VERSION,
      passwordChangedAt: new Date(),
    },
    create: {
      userId,
      passwordHash,
      algorithmVersion: ALGORITHM_VERSION,
    },
  })
}

export function validatePasswordPolicy(password: string): boolean {
  if (password.length < 12) return false
  if (password.length > 128) return false
  // Reasonable complexity can be added here if needed, 
  // but NIST guidelines recommend length over arbitrary complexity
  return true
}
