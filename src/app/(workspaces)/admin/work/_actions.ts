'use server'

import { requireAdminContext } from "@/modules/auth/application/admin-context"
import { prisma } from "@/lib/db/prisma"
import { PortfolioCategory } from "@prisma/client"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { validateAndPublishPortfolioProject } from "@/modules/portfolio/application/portfolio-service"
import { headers } from "next/headers"

export async function getAdminPortfolioProjects(page = 1, search = '') {
  await requireAdminContext({ permission: 'portfolio.read' })

  const take = 10
  const skip = (page - 1) * take

  const where = search ? {
    OR: [
      { titleAr: { contains: search, mode: 'insensitive' as const } },
      { titleEn: { contains: search, mode: 'insensitive' as const } }
    ]
  } : {}

  const [projects, total] = await Promise.all([
    prisma.portfolioProject.findMany({
      where,
      take,
      skip,
      orderBy: { createdAt: 'desc' },
      include: {
        coverImage: true,
      }
    }),
    prisma.portfolioProject.count({ where })
  ])

  return {
    projects,
    total,
    totalPages: Math.ceil(total / take)
  }
}

export async function getPortfolioProject(id: string) {
  await requireAdminContext({ permission: 'portfolio.read' })
  
  const project = await prisma.portfolioProject.findUnique({
    where: { id },
    include: {
      coverImage: true,
      images: {
        orderBy: { displayOrder: 'asc' }
      }
    }
  })

  return project
}

export async function createPortfolioProject(formData: FormData) {
  const ctx = await requireAdminContext({ permission: 'portfolio.create' })
  
  const titleAr = formData.get('titleAr') as string
  const titleEn = formData.get('titleEn') as string | null
  const slug = formData.get('slug') as string
  const shortDescriptionAr = formData.get('shortDescriptionAr') as string
  const category = formData.get('category') as PortfolioCategory
  const externalUrl = formData.get('externalUrl') as string | null

  if (externalUrl && !/^https:\/\//.test(externalUrl)) {
    throw new Error('External URL must use HTTPS')
  }

  const project = await prisma.$transaction(async (tx) => {
    const p = await tx.portfolioProject.create({
      data: {
        titleAr,
        titleEn,
        slug,
        shortDescriptionAr,
        category,
        externalUrl,
        createdByUserId: ctx.userId,
        published: false,
      }
    })

    const h = await headers()
    const ip = h.get('x-forwarded-for') || '127.0.0.1'

    await tx.auditEvent.create({
      data: {
        eventType: 'PORTFOLIO_PROJECT_CREATED',
        actorUserId: ctx.userId,
        resourceType: 'PORTFOLIO_PROJECT',
        resourceId: p.id,
        ipAddress: ip
      }
    })

    return p
  })

  revalidatePath('/admin/work')
  redirect(`/admin/work/${project.id}`)
}

export async function updatePortfolioProject(id: string, formData: FormData) {
  const ctx = await requireAdminContext({ permission: 'portfolio.update' })

  const titleAr = formData.get('titleAr') as string
  const titleEn = formData.get('titleEn') as string | null
  const slug = formData.get('slug') as string
  const shortDescriptionAr = formData.get('shortDescriptionAr') as string
  const category = formData.get('category') as PortfolioCategory
  const externalUrl = formData.get('externalUrl') as string | null

  if (externalUrl && !/^https:\/\//.test(externalUrl)) {
    throw new Error('External URL must use HTTPS')
  }

  await prisma.$transaction(async (tx) => {
    await tx.portfolioProject.update({
      where: { id },
      data: {
        titleAr,
        titleEn,
        slug,
        shortDescriptionAr,
        category,
        externalUrl,
        updatedByUserId: ctx.userId,
      }
    })

    const h = await headers()
    const ip = h.get('x-forwarded-for') || '127.0.0.1'

    await tx.auditEvent.create({
      data: {
        eventType: 'PORTFOLIO_PROJECT_UPDATED',
        actorUserId: ctx.userId,
        resourceType: 'PORTFOLIO_PROJECT',
        resourceId: id,
        ipAddress: ip
      }
    })
  })

  revalidatePath('/admin/work')
  revalidatePath(`/admin/work/${id}`)
}

export async function publishPortfolioProjectAction(id: string) {
  const ctx = await requireAdminContext({ permission: 'portfolio.publish' })
  const h = await headers()
  const ip = h.get('x-forwarded-for') || '127.0.0.1'

  await validateAndPublishPortfolioProject(id, ctx.userId, ip)

  revalidatePath('/admin/work')
  revalidatePath(`/admin/work/${id}`)
}

export async function archivePortfolioProject(id: string) {
  const ctx = await requireAdminContext({ permission: 'portfolio.delete' }) // Use delete or archive perm

  await prisma.$transaction(async (tx) => {
    await tx.portfolioProject.update({
      where: { id },
      data: {
        archivedAt: new Date(),
        published: false
      }
    })

    const h = await headers()
    const ip = h.get('x-forwarded-for') || '127.0.0.1'

    await tx.auditEvent.create({
      data: {
        eventType: 'PORTFOLIO_PROJECT_ARCHIVED',
        actorUserId: ctx.userId,
        resourceType: 'PORTFOLIO_PROJECT',
        resourceId: id,
        ipAddress: ip
      }
    })
  })

  revalidatePath('/admin/work')
  revalidatePath(`/admin/work/${id}`)
}

export async function deletePortfolioProject(id: string) {
  const ctx = await requireAdminContext({ permission: 'portfolio.delete' })

  await prisma.$transaction(async (tx) => {
    await tx.portfolioProject.delete({
      where: { id }
    })

    const h = await headers()
    const ip = h.get('x-forwarded-for') || '127.0.0.1'

    await tx.auditEvent.create({
      data: {
        eventType: 'PORTFOLIO_PROJECT_DELETED',
        actorUserId: ctx.userId,
        resourceType: 'PORTFOLIO_PROJECT',
        resourceId: id,
        ipAddress: ip
      }
    })
  })

  revalidatePath('/admin/work')
  redirect('/admin/work')
}

export async function addPortfolioImage(projectId: string, formData: FormData) {
  const ctx = await requireAdminContext({ permission: 'portfolio.update' })
  
  const storageKey = formData.get('storageKey') as string
  const mimeType = formData.get('mimeType') as string
  const sizeBytes = parseInt(formData.get('sizeBytes') as string, 10)
  const altTextAr = formData.get('altTextAr') as string
  const isCover = formData.get('isCover') === 'true'

  if (!mimeType.startsWith('image/')) {
    throw new Error('Only images are allowed')
  }

  // find max displayOrder
  const lastImage = await prisma.portfolioImage.findFirst({
    where: { portfolioProjectId: projectId },
    orderBy: { displayOrder: 'desc' }
  })
  
  const nextOrder = (lastImage?.displayOrder ?? -1) + 1

  await prisma.$transaction(async (tx) => {
    const image = await tx.portfolioImage.create({
      data: {
        portfolioProjectId: projectId,
        storageKey,
        mimeType,
        sizeBytes,
        altTextAr,
        displayOrder: nextOrder,
        uploadedByUserId: ctx.userId,
      }
    })

    if (isCover) {
      await tx.portfolioProject.update({
        where: { id: projectId },
        data: { coverImageId: image.id }
      })
    }

    const h = await headers()
    const ip = h.get('x-forwarded-for') || '127.0.0.1'

    await tx.auditEvent.create({
      data: {
        eventType: 'PORTFOLIO_IMAGE_ADDED',
        actorUserId: ctx.userId,
        resourceType: 'PORTFOLIO_PROJECT',
        resourceId: projectId,
        metadata: { imageId: image.id, isCover },
        ipAddress: ip
      }
    })
  })

  revalidatePath(`/admin/work/${projectId}`)
}

export async function removePortfolioImage(imageId: string) {
  const ctx = await requireAdminContext({ permission: 'portfolio.update' })

  await prisma.$transaction(async (tx) => {
    const image = await tx.portfolioImage.findUnique({
      where: { id: imageId },
      select: { portfolioProjectId: true }
    })

    if (!image) return

    await tx.portfolioImage.delete({
      where: { id: imageId }
    })

    const h = await headers()
    const ip = h.get('x-forwarded-for') || '127.0.0.1'

    await tx.auditEvent.create({
      data: {
        eventType: 'PORTFOLIO_IMAGE_REMOVED',
        actorUserId: ctx.userId,
        resourceType: 'PORTFOLIO_PROJECT',
        resourceId: image.portfolioProjectId,
        metadata: { imageId },
        ipAddress: ip
      }
    })
  })

  // We should fetch the project ID first, but for simplicity we assume it's passed or can be retrieved
  revalidatePath(`/admin/work`)
}
