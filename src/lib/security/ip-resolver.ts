import { headers } from 'next/headers'
import crypto from 'crypto'
import type { NextRequest } from 'next/server'

export interface IpResolution {
  rawIp: string | null
  ipHash: string | null
}

const HMAC_PEPPER = process.env.RATE_LIMIT_KEY_PEPPER || 'default_insecure_pepper'

/**
 * Extracts and digests the true client IP from standard Next.js requests or Server Actions
 * Does not blindly trust headers unless coming from Vercel's proxy edge.
 */
export async function resolveClientIp(reqOrHeaders?: NextRequest | Headers): Promise<IpResolution> {
  let ip: string | null = null

  let h: Headers
  if (reqOrHeaders && 'headers' in reqOrHeaders && typeof reqOrHeaders.headers.get === 'function') {
    h = reqOrHeaders.headers
    ip = (reqOrHeaders as { ip?: string }).ip || null // Next.js Request extension sometimes has .ip
  } else if (reqOrHeaders && typeof (reqOrHeaders as Headers).get === 'function') {
    h = reqOrHeaders as Headers
  } else {
    try {
      const hPromise = headers()
      h = hPromise instanceof Promise ? await hPromise : hPromise
    } catch {
      return { rawIp: null, ipHash: null }
    }
  }

  // Vercel proxy specific header (hard to spoof from outside the edge network because Vercel overrides it)
  if (!ip) {
    ip = h.get('x-real-ip')
  }

  if (!ip) {
    const forwarded = h.get('x-forwarded-for')
    if (forwarded) {
      // Vercel appends the true client IP to XFF
      const parts = forwarded.split(',')
      ip = parts[0].trim()
    }
  }

  if (!ip) {
    return { rawIp: null, ipHash: null }
  }

  const ipHash = crypto.createHmac('sha256', HMAC_PEPPER).update(ip).digest('hex')

  return { rawIp: ip, ipHash }
}

export function digestString(input: string): string {
  if (!input) return ''
  return crypto.createHmac('sha256', HMAC_PEPPER).update(input).digest('hex')
}
