export const SENSITIVE_KEYS = new Set([
  'password',
  'passwordconfirmation',
  'passwordhash',
  'otp',
  'otpdigest',
  'encryptedpayload',
  'plainotp',
  'authorizationcode',
  'codeverifier',
  'idtoken',
  'accesstoken',
  'refreshtoken',
  'sessiontoken',
  'cookie',
  'passwordpepper',
  'otpsecret',
  'registrationencryptionkey',
  'nonce',
  'state'
])

export function redactObject(obj: unknown): unknown {
  if (obj === null || obj === undefined) return obj
  if (typeof obj !== 'object') return obj
  if (Array.isArray(obj)) {
    return obj.map(redactObject)
  }

  const objRecord = obj as Record<string, unknown>
  const redacted: Record<string, unknown> = {}
  for (const key of Object.keys(objRecord)) {
    const normalizedKey = key.toLowerCase().replace(/[^a-z]/g, '')
    if (SENSITIVE_KEYS.has(normalizedKey)) {
      redacted[key] = '[REDACTED]'
    } else {
      redacted[key] = redactObject(objRecord[key])
    }
  }
  return redacted
}
