import crypto from 'crypto'

function getKey(): Buffer {
  const keyHex = process.env.REGISTRATION_ENCRYPTION_KEY
  if (!keyHex) {
    if (process.env.NODE_ENV === 'production' || process.env.APP_ENV === 'preview') {
      throw new Error('PRODUCTION_CONFIGURATION_ERROR: REGISTRATION_ENCRYPTION_KEY is missing.')
    }
    // Strict requirement: tests must inject a key or we panic
    throw new Error('REGISTRATION_ENCRYPTION_KEY is missing.')
  }
  
  const key = Buffer.from(keyHex, 'hex')
  if (key.length !== 32) {
    throw new Error('REGISTRATION_ENCRYPTION_KEY must be exactly 32 bytes (64 hex characters).')
  }
  return key
}

export type EncryptedRegistration = {
  encryptedPayload: string
  iv: string
  authTag: string
  cipherVersion: string
  keyVersion: string
}

export function encryptRegistration(pendingRegistrationId: string, payload: unknown): EncryptedRegistration {
  const key = getKey()
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  
  // Authenticated Additional Data binds the cipher to the specific ID
  // preventing a valid payload from being reused in a different challenge
  cipher.setAAD(Buffer.from(`ZOOMA:PENDING-REGISTRATION:v1:${pendingRegistrationId}:REGISTER:aes-256-gcm`, 'utf8'))
  
  const plaintext = JSON.stringify(payload)
  let encrypted = cipher.update(plaintext, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  
  const authTag = cipher.getAuthTag().toString('hex')

  return {
    encryptedPayload: encrypted,
    iv: iv.toString('hex'),
    authTag,
    cipherVersion: 'aes-256-gcm',
    keyVersion: 'v1'
  }
}

export function decryptRegistration(pendingRegistrationId: string, data: EncryptedRegistration): unknown {
  if (data.cipherVersion !== 'aes-256-gcm') {
    throw new Error('Unsupported cipher version')
  }

  const key = getKey()
  const iv = Buffer.from(data.iv, 'hex')
  const authTag = Buffer.from(data.authTag, 'hex')
  
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(authTag)
  decipher.setAAD(Buffer.from(`ZOOMA:PENDING-REGISTRATION:v1:${pendingRegistrationId}:REGISTER:${data.cipherVersion}`, 'utf8'))

  let decrypted = decipher.update(data.encryptedPayload, 'hex', 'utf8')
  decrypted += decipher.final('utf8')

  return JSON.parse(decrypted)
}
