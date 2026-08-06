import crypto from 'crypto'
import { ServerEnv } from '@/lib/env/server-env'

export type EncryptedPayload = {
  algorithm: "aes-256-gcm"
  keyVersion: string
  ciphertext: string
  iv: string
  authTag: string
  aadFormat: string
}

export type OutboxAadData = {
  eventId: string
  eventType: string
  purpose: string
  recipientHash: string
}

function getOutboxKey(keyVersion: string): Buffer {
  const envKeyVersion = ServerEnv.OUTBOX_ENCRYPTION_KEY_VERSION
  if (!envKeyVersion) {
    throw new Error('OUTBOX_CONFIGURATION_ERROR: OUTBOX_ENCRYPTION_KEY_VERSION is not configured')
  }
  if (keyVersion !== envKeyVersion) {
    throw new Error(`OUTBOX_CONFIGURATION_ERROR: Unknown key version: ${keyVersion}`)
  }
  
  const b64Key = ServerEnv.OUTBOX_ENCRYPTION_KEY
  if (!b64Key) {
    throw new Error('OUTBOX_CONFIGURATION_ERROR: OUTBOX_ENCRYPTION_KEY is not configured')
  }

  let key: Buffer
  try {
    key = Buffer.from(b64Key, 'base64')
  } catch (e) {
    throw new Error('OUTBOX_CONFIGURATION_ERROR: OUTBOX_ENCRYPTION_KEY is not valid base64')
  }

  if (key.length !== 32) {
    throw new Error('OUTBOX_CONFIGURATION_ERROR: OUTBOX_ENCRYPTION_KEY must be exactly 32 bytes when base64 decoded')
  }

  return key
}

function constructAad(data: OutboxAadData): Buffer {
  // stable AAD format: v1|eventId|eventType|purpose|recipientHash
  const aadString = `v1|${data.eventId}|${data.eventType}|${data.purpose}|${data.recipientHash}`
  return Buffer.from(aadString, 'utf8')
}

export function encryptOutboxPayload(payload: object, aadData: OutboxAadData): EncryptedPayload {
  const keyVersion = ServerEnv.OUTBOX_ENCRYPTION_KEY_VERSION || '1'
  const key = getOutboxKey(keyVersion)
  const iv = crypto.randomBytes(12)
  const aad = constructAad(aadData)

  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  cipher.setAAD(aad)

  const plaintext = Buffer.from(JSON.stringify(payload), 'utf8')
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()])
  const authTag = cipher.getAuthTag()

  return {
    algorithm: "aes-256-gcm",
    keyVersion,
    ciphertext: ciphertext.toString('base64'),
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64'),
    aadFormat: 'v1'
  }
}

export function decryptOutboxPayload(encrypted: EncryptedPayload, aadData: OutboxAadData): any {
  if (encrypted.algorithm !== 'aes-256-gcm') {
    throw new Error('Unsupported encryption algorithm')
  }

  const key = getOutboxKey(encrypted.keyVersion)
  const iv = Buffer.from(encrypted.iv, 'base64')
  const authTag = Buffer.from(encrypted.authTag, 'base64')
  const ciphertext = Buffer.from(encrypted.ciphertext, 'base64')
  const aad = constructAad(aadData) // Always uses v1 as per current implementation

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAAD(aad)
  decipher.setAuthTag(authTag)

  try {
    const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()])
    return JSON.parse(plaintext.toString('utf8'))
  } catch (err) {
    throw new Error('Outbox decryption failed: Invalid ciphertext, AAD, or auth tag')
  }
}
