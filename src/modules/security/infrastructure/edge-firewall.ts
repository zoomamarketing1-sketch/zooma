import { prisma } from '@/lib/db/prisma'

export interface EdgeFirewallProvider {
  blockIp(ip: string, expiresAt?: Date): Promise<void>
  unblockIp(ip: string): Promise<void>
}

export class VercelFirewallProvider implements EdgeFirewallProvider {
  async blockIp(ip: string, expiresAt?: Date): Promise<void> {
    // Simulated Vercel Firewall API integration
    console.log(`[VercelFirewallProvider] Blocking IP ${ip} until ${expiresAt}`)
  }

  async unblockIp(ip: string): Promise<void> {
    // Simulated Vercel Firewall API integration
    console.log(`[VercelFirewallProvider] Unblocking IP ${ip}`)
  }
}

export class MockEdgeFirewallProvider implements EdgeFirewallProvider {
  async blockIp(ip: string, expiresAt?: Date): Promise<void> {
    console.log(`[MockEdgeFirewallProvider] Blocking IP ${ip} until ${expiresAt}`)
  }
  async unblockIp(ip: string): Promise<void> {
    console.log(`[MockEdgeFirewallProvider] Unblocking IP ${ip}`)
  }
}

export const edgeFirewall = process.env.NODE_ENV === 'production' ? new VercelFirewallProvider() : new MockEdgeFirewallProvider()

export async function processEdgeFirewallOutbox() {
  const events = await prisma.outboxEvent.findMany({
    where: { 
      eventType: { in: ['EDGE_FIREWALL_BLOCK_REQUESTED', 'EDGE_FIREWALL_UNBLOCK_REQUESTED'] },
      status: 'PENDING',
      nextAttemptAt: { lte: new Date() }
    },
    take: 50
  })

  for (const ev of events) {
    try {
      const payload = ev.payload as { blockId: string, ipHash: string, action: string, expiresAt?: string }
      if (ev.eventType === 'EDGE_FIREWALL_BLOCK_REQUESTED') {
        // Note: We use ipHash in payload as raw IP isn't stored
        // In a real implementation we would need a secure way to access raw IP for the WAF
        await edgeFirewall.blockIp(payload.ipHash, payload.expiresAt ? new Date(payload.expiresAt) : undefined)
      } else if (ev.eventType === 'EDGE_FIREWALL_UNBLOCK_REQUESTED') {
        await edgeFirewall.unblockIp(payload.ipHash)
      }

      await prisma.outboxEvent.update({
        where: { id: ev.id },
        data: { status: 'PUBLISHED', publishedAt: new Date() }
      })
    } catch (err: unknown) {
      await prisma.outboxEvent.update({
        where: { id: ev.id },
        data: {
          attemptCount: { increment: 1 },
          nextAttemptAt: new Date(Date.now() + 5 * 60 * 1000), // Retry in 5 mins
          lastFailureCat: err instanceof Error ? err.message : 'Unknown error'
        }
      })
    }
  }
}
