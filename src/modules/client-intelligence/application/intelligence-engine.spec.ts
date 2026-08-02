import { describe, it, expect } from 'vitest'
import { IntelligenceEngine } from './intelligence-engine'

describe('IntelligenceEngine', () => {
  it('calculates perfect scores for flawless metrics', () => {
    const metrics = {
      activeProjects: 10,
      openTickets: 0,
      unresolvedConversations: 0,
      daysSinceLastInteraction: 1,
    }
    
    const engine = new IntelligenceEngine()
    const result = engine.calculate(metrics)
    
    expect(result.engagementScore).toBeGreaterThanOrEqual(90)
    expect(result.deliveryScore).toBeGreaterThanOrEqual(90)
    expect(result.healthBand).toBe('HEALTHY')
  })

  it('calculates AT_RISK band for low engagement', () => {
    const metrics = {
      activeProjects: 1,
      openTickets: 5,
      unresolvedConversations: 10,
      daysSinceLastInteraction: 45,
    }
    
    const engine = new IntelligenceEngine()
    const result = engine.calculate(metrics)
    
    expect(result.engagementScore).toBeLessThan(60)
    expect(['AT_RISK', 'CRITICAL']).toContain(result.healthBand)
  })
})
