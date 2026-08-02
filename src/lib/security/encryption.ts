import crypto from 'crypto'

// The key should be exactly 32 bytes (256 bits) for aes-256-gcm.
// In production, this MUST come from an environment variable.
const getEncryptionKey = () => {
  const keyBase64 = process.env.MFA_ENCRYPTION_KEY
  if (!keyBase64) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('PRODUCTION_CONFIGURATION_ERROR: MFA_ENCRYPTION_KEY is missing.')
    }
    // Development fallback (32 bytes)
    return crypto.createHash('sha256').update('zooma-dev-mfa-key-fallback').digest()
  }
  return Buffer.from(keyBase64, 'base64')
}

// Current version tag, helps with future rotation
const ENCRYPTION_VERSION = 'v1'

export function encryptSecret(plainText: string): string {
  const key = getEncryptionKey()
  const iv = crypto.randomBytes(12) // Standard for GCM
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  
  let encrypted = cipher.update(plainText, 'utf8', 'base64')
  encrypted += cipher.final('base64')
  const authTag = cipher.getAuthTag().toString('base64')

  // Format: version:iv:authTag:encryptedData
  return `${ENCRYPTION_VERSION}:${iv.toString('base64')}:${authTag}:${encrypted}`
}

export function decryptSecret(encryptedString: string): string {
  const parts = encryptedString.split(':')
  if (parts.length !== 4) {
    throw new Error('Invalid encrypted format.')
  }

  const [version, ivBase64, authTagBase64, encryptedData] = parts
  
  if (version !== ENCRYPTION_VERSION) {
    throw new Error(`Unsupported encryption version: ${version}`)
  }

  const key = getEncryptionKey()
  const iv = Buffer.from(ivBase64, 'base64')
  const authTag = Buffer.from(authTagBase64, 'base64')

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(authTag)

  let decrypted = decipher.update(encryptedData, 'base64', 'utf8')
  decrypted += decipher.final('utf8')

  return decrypted
}
