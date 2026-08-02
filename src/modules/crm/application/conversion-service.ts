import { prisma } from '@/lib/db/prisma'

/**
 * Executes the complete transactional business workflow for converting a Lead into a Client.
 * 
 * Flow:
 * 1. Mark Lead as WON
 * 2. Close Opportunity as WON
 * 3. Create a new Client Tenant
 * 4. Create a Client Profile
 * 5. Create a Membership (Owner Role) for the primary contact in the new Tenant
 * 6. Create an Onboarding Submission placeholder
 * 7. Create the Initial Project
 * 8. Create the Initial Subscription
 * 9. Emit an Audit Event
 */
export async function convertLeadToClient(options: {
  leadId: string
  opportunityId: string
  actorId: string
  companyName: string
  planId: string
}) {
  return await prisma.$transaction(async (tx) => {
    // 1. Fetch Lead & Opportunity
    const lead = await tx.lead.findUnique({ where: { id: options.leadId } })
    const opp = await tx.opportunity.findUnique({ where: { id: options.opportunityId } })

    if (!lead || !opp) {
      throw new Error('Lead or Opportunity not found')
    }

    if (lead.status === 'WON' || opp.stage === 'WON') {
      throw new Error('Lead is already converted')
    }

    // 2. Mark as WON
    await tx.lead.update({
      where: { id: lead.id },
      data: { status: 'WON' }
    })
    
    await tx.opportunity.update({
      where: { id: opp.id },
      data: { stage: 'WON' }
    })

    // 3. Create Client Tenant
    // Generate a unique slug based on company name safely
    const baseSlug = options.companyName.toLowerCase().replace(/[^a-z0-9]/g, '-')
    let slug = baseSlug
    let attempt = 1
    while (await tx.tenant.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${attempt}`
      attempt++
    }

    const tenant = await tx.tenant.create({
      data: {
        name: options.companyName,
        slug,
        kind: 'CLIENT'
      }
    })

    // 4. Create Client Profile
    await tx.clientProfile.create({
      data: {
        tenantId: tenant.id,
        companyName: options.companyName
      }
    })

    // 5. Assign user as OWNER if email exists (we assume they have an account or will be invited)
    // If the user doesn't exist yet, we create a placeholder user (or just use actorId for now)
    // Let's find or create a user by lead email
    let clientUserId: string | undefined

    if (lead.email) {
      let clientUser = await tx.user.findUnique({ where: { email: lead.email } })
      if (!clientUser) {
        clientUser = await tx.user.create({
          data: {
            email: lead.email,
            name: `${lead.firstName} ${lead.lastName || ''}`.trim()
          }
        })
      }
      clientUserId = clientUser.id

      // 5.1 Create Membership
      const ownerRole = await tx.role.findUnique({ where: { name: 'owner' } })
      if (ownerRole) {
        const membership = await tx.membership.create({
          data: {
            userId: clientUserId,
            tenantId: tenant.id,
            active: true
          }
        })
        await tx.membershipRole.create({
          data: {
            membershipId: membership.id,
            roleId: ownerRole.id
          }
        })
      }
    }

    // 6. Create Onboarding Submission
    await tx.onboardingSubmission.create({
      data: {
        data: { leadId: lead.id, companyName: options.companyName },
        status: 'PENDING'
      }
    })

    // 7. Create Initial Project
    await tx.project.create({
      data: {
        tenantId: tenant.id,
        name: `${options.companyName} - Initial Launch`,
        status: 'ONBOARDING'
      }
    })

    // 8. Create Subscription
    const plan = await tx.plan.findUnique({ where: { id: options.planId } })
    if (!plan) throw new Error('Plan not found')

    const now = new Date()
    const nextMonth = new Date()
    nextMonth.setMonth(now.getMonth() + 1)

    await tx.subscription.create({
      data: {
        tenantId: tenant.id,
        planId: plan.id,
        status: 'ACTIVE',
        currentPeriodStart: now,
        currentPeriodEnd: nextMonth
      }
    })

    // 9. Audit Event
    await tx.auditEvent.create({
      data: {
        tenantId: tenant.id,
        eventType: 'LEAD_CONVERTED_TO_CLIENT',
        actorUserId: options.actorId,
        resourceType: 'TENANT',
        resourceId: tenant.id,
        metadata: {
          leadId: lead.id,
          opportunityId: opp.id
        }
      }
    })

    return {
      tenant,
      clientUserId
    }
  })
}
