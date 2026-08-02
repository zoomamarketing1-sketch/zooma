import { prisma } from '@/lib/db/prisma'
import { IntelligenceEngine, MetricPayload, IntelligenceResult, RuleExplanation } from './intelligence-engine'
import crypto from 'crypto'

export interface ClientIntelligenceDTO {
  healthBand: string
  engagementScore: number
  deliveryScore: number
  explanations: Array<{ key: string, explanation: string }>
  snapshotDate: string
}

export interface AdminIntelligenceDTO {
  healthBand: string
  engagementScore: number
  deliveryScore: number
  internalExplanations: RuleExplanation[]
  snapshotDate: string
  metrics: MetricPayload
}

export class IntelligenceService {
  private engine = new IntelligenceEngine()

  async generateSnapshot(tenantId: string) {
    // Collect metrics (stubbed queries for demonstration of Phase 6D intelligence collection)
    const projects = await prisma.project.count({ where: { tenantId, status: 'ACTIVE' } })
    const tickets = await prisma.ticket.count({ where: { tenantId, status: 'NEW' } })
    
    // Fallback stub for missing metric
    const daysSinceLastInteraction = 10 

    const metrics: MetricPayload = {
      activeProjects: projects,
      openTickets: tickets,
      unresolvedConversations: 0,
      daysSinceLastInteraction
    }

    const result = this.engine.calculate(metrics)

    const snapshotDate = new Date()
    const refreshAfter = new Date(snapshotDate.getTime() + 24 * 60 * 60 * 1000) // 24 hours
    const snapshotKey = crypto.createHash('sha256').update(`${tenantId}-${snapshotDate.toISOString().split('T')[0]}`).digest('hex')

    const snapshot = await prisma.clientIntelligenceSnapshot.upsert({
      where: {
        tenantId_snapshotKey: {
          tenantId,
          snapshotKey
        }
      },
      update: {
        healthBand: result.healthBand,
        engagementScore: result.engagementScore,
        deliveryScore: result.deliveryScore,
        metricPayload: metrics as never,
        explanationPayload: result.explanations as never,
        refreshAfter
      },
      create: {
        tenantId,
        snapshotKey,
        snapshotDate,
        calculationVersion: '1.0',
        schemaVersion: '1.0',
        healthBand: result.healthBand,
        engagementScore: result.engagementScore,
        deliveryScore: result.deliveryScore,
        metricPayload: metrics as never,
        explanationPayload: result.explanations as never,
        sourceDataCutoff: snapshotDate,
        refreshAfter
      }
    })

    return snapshot
  }

  async getAdminIntelligence(tenantId: string): Promise<AdminIntelligenceDTO | null> {
    const snapshot = await prisma.clientIntelligenceSnapshot.findFirst({
      where: { tenantId },
      orderBy: { snapshotDate: 'desc' }
    })

    if (!snapshot) return null

    return {
      healthBand: snapshot.healthBand,
      engagementScore: snapshot.engagementScore,
      deliveryScore: snapshot.deliveryScore,
      internalExplanations: snapshot.explanationPayload as unknown as RuleExplanation[],
      snapshotDate: snapshot.snapshotDate.toISOString(),
      metrics: snapshot.metricPayload as unknown as MetricPayload
    }
  }

  async getClientIntelligence(tenantId: string): Promise<ClientIntelligenceDTO | null> {
    const snapshot = await prisma.clientIntelligenceSnapshot.findFirst({
      where: { tenantId },
      orderBy: { snapshotDate: 'desc' }
    })

    if (!snapshot) return null

    const allExplanations = snapshot.explanationPayload as unknown as RuleExplanation[]
    
    // Privacy: Only expose rules that have a client-safe explanation, and DO NOT expose internal flags
    const safeExplanations = allExplanations
      .filter(e => e.clientSafeExplanation)
      .map(e => ({
        key: e.key,
        explanation: e.clientSafeExplanation!
      }))

    return {
      healthBand: snapshot.healthBand,
      engagementScore: snapshot.engagementScore,
      deliveryScore: snapshot.deliveryScore,
      explanations: safeExplanations,
      snapshotDate: snapshot.snapshotDate.toISOString()
    }
  }
}
