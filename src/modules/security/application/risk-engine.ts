import { getActiveSignals } from './signal-service'

export interface RiskEvaluationContext {
  scopeType: 'IP_DIGEST' | 'DEVICE_SESSION' | 'USER' | 'EMAIL_DIGEST'
  scopeDigest: string
  action: string // e.g. "LOGIN", "REGISTER", "PASSWORD_RESET"
}

export interface RiskDecision {
  action: 'ALLOW' | 'CHALLENGE' | 'BLOCK'
  reasonCode?: string
  suggestedDurationMinutes?: number
}

/**
 * Basic Risk Engine that aggregates signal weights.
 */
export async function evaluateRisk(context: RiskEvaluationContext): Promise<RiskDecision> {
  const signals = await getActiveSignals(context.scopeType, context.scopeDigest)

  let totalWeight = 0
  let hasCriticalSignal = false

  for (const sig of signals) {
    totalWeight += sig.weight
    if (sig.confidence === 'CONFIRMED' && sig.weight >= 10) {
      hasCriticalSignal = true
    }
  }

  // Precedence 1: Immediate confirmed high-weight threat
  if (hasCriticalSignal) {
    return {
      action: 'BLOCK',
      reasonCode: 'CONFIRMED_THREAT',
      suggestedDurationMinutes: 60 * 24 // 24 hours
    }
  }

  // Precedence 2: Accumulation of medium/low signals
  if (totalWeight >= 20) {
    return {
      action: 'BLOCK',
      reasonCode: 'HIGH_RISK_ACCUMULATION',
      suggestedDurationMinutes: 60 // 1 hour
    }
  }

  // Precedence 3: Suspicious but not block-worthy
  if (totalWeight >= 10) {
    return {
      action: 'CHALLENGE', // Require Step-up / OTP / Captcha
      reasonCode: 'ELEVATED_RISK'
    }
  }

  return { action: 'ALLOW' }
}
