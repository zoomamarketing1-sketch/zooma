import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { encryptOutboxPayload, decryptOutboxPayload } from '@/lib/security/outbox-encryption'

describe('Outbox Encryption', () => {
  const validKey = 'NM48ykjJdERaZdhzheTbwRiIOyVTCpvSdg3pHkRNC0k=' // 32 bytes base64
  const payload = { test: 'data', secret: 'value' }
  const aad = {
    eventId: 'event-123',
    eventType: 'TEST_EVENT',
    purpose: 'TEST_PURPOSE',
    recipientHash: 'recipient-hash-123'
  }

  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('Succeeds with valid key, AAD, and ciphertext', () => {
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY', validKey)
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY_VERSION', '1')

    const encrypted = encryptOutboxPayload(payload, aad)
    expect(encrypted.algorithm).toBe('aes-256-gcm')
    expect(encrypted.keyVersion).toBe('1')
    expect(encrypted.ciphertext).toBeDefined()
    expect(encrypted.iv).toBeDefined()
    expect(encrypted.authTag).toBeDefined()

    const decrypted = decryptOutboxPayload(encrypted, aad)
    expect(decrypted).toEqual(payload)
  })

  it('Throws OUTBOX_CONFIGURATION_ERROR if key is missing', () => {
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY_VERSION', '1')
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY', '')

    expect(() => encryptOutboxPayload(payload, aad)).toThrow('OUTBOX_CONFIGURATION_ERROR: OUTBOX_ENCRYPTION_KEY is not configured')
  })

  it('Throws OUTBOX_CONFIGURATION_ERROR if key version is missing', () => {
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY', validKey)
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY_VERSION', '')

    expect(() => encryptOutboxPayload(payload, aad)).toThrow('OUTBOX_CONFIGURATION_ERROR: OUTBOX_ENCRYPTION_KEY_VERSION is not configured')
  })

  it('Throws OUTBOX_CONFIGURATION_ERROR if key length is not 32 bytes', () => {
    const invalidKey = Buffer.from('too-short').toString('base64')
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY', invalidKey)
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY_VERSION', '1')

    expect(() => encryptOutboxPayload(payload, aad)).toThrow('OUTBOX_CONFIGURATION_ERROR: OUTBOX_ENCRYPTION_KEY must be exactly 32 bytes when base64 decoded')
  })

  it('Throws error if decrypting with wrong key', () => {
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY', validKey)
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY_VERSION', '1')

    const encrypted = encryptOutboxPayload(payload, aad)

    // Stub a different valid key for decryption
    const anotherKey = Buffer.alloc(32, 'a').toString('base64')
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY', anotherKey)

    expect(() => decryptOutboxPayload(encrypted, aad)).toThrow('Outbox decryption failed')
  })

  it('Throws error if ciphertext is modified', () => {
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY', validKey)
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY_VERSION', '1')

    const encrypted = encryptOutboxPayload(payload, aad)
    
    // Modify ciphertext
    const rawCipher = Buffer.from(encrypted.ciphertext, 'base64')
    rawCipher[0] ^= 1 // flip a bit
    encrypted.ciphertext = rawCipher.toString('base64')

    expect(() => decryptOutboxPayload(encrypted, aad)).toThrow('Outbox decryption failed')
  })

  it('Throws error if auth tag is modified', () => {
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY', validKey)
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY_VERSION', '1')

    const encrypted = encryptOutboxPayload(payload, aad)
    
    // Modify auth tag
    const rawTag = Buffer.from(encrypted.authTag, 'base64')
    rawTag[0] ^= 1
    encrypted.authTag = rawTag.toString('base64')

    expect(() => decryptOutboxPayload(encrypted, aad)).toThrow('Outbox decryption failed')
  })

  it('Throws error if wrong AAD is supplied during decryption', () => {
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY', validKey)
    vi.stubEnv('OUTBOX_ENCRYPTION_KEY_VERSION', '1')

    const encrypted = encryptOutboxPayload(payload, aad)
    
    const wrongAad = { ...aad, eventId: 'different-event-id' }

    expect(() => decryptOutboxPayload(encrypted, wrongAad)).toThrow('Outbox decryption failed')
  })
})
