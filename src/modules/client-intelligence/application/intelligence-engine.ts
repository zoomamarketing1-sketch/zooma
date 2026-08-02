export interface MetricPayload {
  activeProjects: number
  openTickets: number
  unresolvedConversations: number
  daysSinceLastInteraction: number
}

export interface RuleExplanation {
  key: string
  metric: string
  contribution: number
  clientSafeExplanation?: string
  adminExplanation: string
}

export interface IntelligenceResult {
  healthBand: 'HEALTHY' | 'WATCH' | 'AT_RISK' | 'CRITICAL' | 'UNKNOWN'
  engagementScore: number
  deliveryScore: number
  explanations: RuleExplanation[]
}

const RULES = [
  {
    key: 'INACTIVE_30_DAYS',
    metric: 'daysSinceLastInteraction',
    threshold: 30,
    contribution: -20,
    adminExplanation: 'Client has not interacted in over 30 days. Risk of churn.',
    clientSafeExplanation: 'We haven\'t heard from you in a while!'
  },
  {
    key: 'HIGH_OPEN_TICKETS',
    metric: 'openTickets',
    threshold: 5,
    contribution: -15,
    adminExplanation: 'More than 5 open tickets indicates frustration or blocked delivery.'
  },
  {
    key: 'ACTIVE_PROJECTS_HEALTHY',
    metric: 'activeProjects',
    threshold: 1, // must be >= 1
    contribution: 20,
    adminExplanation: 'Client has active projects, showing ongoing engagement.',
    clientSafeExplanation: 'Your projects are actively being worked on.'
  }
]

export class IntelligenceEngine {
  calculate(metrics: MetricPayload): IntelligenceResult {
    let baseScore = 70
    const explanations: RuleExplanation[] = []

    // Rule 1: Inactivity
    if (metrics.daysSinceLastInteraction > 30) {
      baseScore += -20
      explanations.push({
        key: 'INACTIVE_30_DAYS',
        metric: 'daysSinceLastInteraction',
        contribution: -20,
        adminExplanation: 'Client has not interacted in over 30 days.',
        clientSafeExplanation: 'We miss you! It’s been a while since we last connected.'
      })
    }

    // Rule 2: Open Tickets
    if (metrics.openTickets >= 5) {
      baseScore += -15
      explanations.push({
        key: 'HIGH_OPEN_TICKETS',
        metric: 'openTickets',
        contribution: -15,
        adminExplanation: `High volume of open tickets (${metrics.openTickets}).`
      })
    }

    // Rule 3: Active Projects
    if (metrics.activeProjects >= 1) {
      baseScore += 20
      explanations.push({
        key: 'ACTIVE_PROJECTS_HEALTHY',
        metric: 'activeProjects',
        contribution: 20,
        adminExplanation: 'Client has active ongoing projects.',
        clientSafeExplanation: 'Your projects are moving forward.'
      })
    }

    // Cap score between 0 and 100
    const finalScore = Math.max(0, Math.min(100, baseScore))

    let band: 'HEALTHY' | 'WATCH' | 'AT_RISK' | 'CRITICAL' | 'UNKNOWN' = 'UNKNOWN'
    if (finalScore >= 80) band = 'HEALTHY'
    else if (finalScore >= 60) band = 'WATCH'
    else if (finalScore >= 40) band = 'AT_RISK'
    else band = 'CRITICAL'

    return {
      healthBand: band,
      engagementScore: finalScore,
      deliveryScore: 100, // Stubbed for Phase 6D
      explanations
    }
  }
}
