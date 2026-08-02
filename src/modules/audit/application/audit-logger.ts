import { prisma } from '@/lib/db/prisma'
import { Prisma } from '@prisma/client'

type AuditEventPayload = {
  eventType: string
  actorUserId?: string
  actorRoleCtx?: string
  tenantId?: string
  resourceType: string
  resourceId: string
  requestId?: string
  metadata?: Record<string, unknown>
  success?: boolean
  ipAddress?: string
  userAgent?: string
}

// Ensure no sensitive data makes it into metadata
function sanitizeMetadata(metadata?: Record<string, unknown>) {
  if (!metadata) return null
  const sanitized = { ...metadata }
  const sensitiveKeys = ['password', 'token', 'secret', 'cookie', 'authorization', 'magicLink']
  
  for (const key of Object.keys(sanitized)) {
    if (sensitiveKeys.some(sk => key.toLowerCase().includes(sk))) {
      sanitized[key] = '[REDACTED]'
    }
  }
  return sanitized
}

export async function logAuditEvent(payload: AuditEventPayload) {
  try {
    await prisma.auditEvent.create({
      data: {
        eventType: payload.eventType,
        actorUserId: payload.actorUserId,
        actorRoleCtx: payload.actorRoleCtx,
        tenantId: payload.tenantId,
        resourceType: payload.resourceType,
        resourceId: payload.resourceId,
        requestId: payload.requestId,
        metadata: (sanitizeMetadata(payload.metadata) ?? undefined) as Prisma.InputJsonValue | undefined,
        success: payload.success ?? true,
        ipAddress: payload.ipAddress, // Should be privacy-conscious form upstream
        userAgent: payload.userAgent,
      },
    })
  } catch (error) {
    // Audit logs should not crash the main application flow if they fail,
    // but we should log the failure to the console/system logger.
    console.error('Failed to write audit log:', error)
  }
}
