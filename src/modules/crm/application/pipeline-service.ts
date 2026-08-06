import { prisma } from '@/lib/db/prisma'

export async function createDefaultStages(tenantId: string) {
  const defaults = [
    { code: 'QUALIFICATION', nameAr: 'تأهيل', nameEn: 'Qualification', position: 1, probabilityPercent: 10 },
    { code: 'PROPOSAL', nameAr: 'تقديم العرض', nameEn: 'Proposal', position: 2, probabilityPercent: 30 },
    { code: 'NEGOTIATION', nameAr: 'تفاوض', nameEn: 'Negotiation', position: 3, probabilityPercent: 70 },
    { code: 'CONTRACT', nameAr: 'عقد', nameEn: 'Contract', position: 4, probabilityPercent: 90 },
    { code: 'WON', nameAr: 'مغلقة كسبت', nameEn: 'Closed Won', position: 5, probabilityPercent: 100, terminalType: 'WON' },
    { code: 'LOST', nameAr: 'مغلقة خسرت', nameEn: 'Closed Lost', position: 6, probabilityPercent: 0, terminalType: 'LOST' },
  ]

  return await prisma.$transaction(
    defaults.map(stage =>
      prisma.pipelineStage.upsert({
        where: { code_tenantId: { code: stage.code, tenantId } },
        update: {},
        create: { ...stage, tenantId },
      })
    )
  )
}
