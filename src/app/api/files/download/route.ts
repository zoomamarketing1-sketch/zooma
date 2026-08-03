import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { storage } from '@/modules/files/infrastructure/storage'
import { validateSession } from '@/modules/auth/infrastructure/session'
import { resolveClientIp } from '@/lib/security/ip-resolver'
import { checkActiveBlocks } from '@/modules/security/application/block-service'

export async function GET(req: NextRequest) {
  try {
    const sessionData = await validateSession()
    
    if (!sessionData) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { user } = sessionData

    const ipContext = await resolveClientIp()
    if (ipContext.ipHash) {
      const siteBlocks = await checkActiveBlocks('IP_DIGEST', ipContext.ipHash, 'SITE_ACCESS')
      if (siteBlocks.length > 0) {
        return NextResponse.json({ error: 'Blocked' }, { status: 403 })
      }
    }
    const userBlocks = await checkActiveBlocks('USER', user.id, 'SITE_ACCESS')
    if (userBlocks.length > 0) {
      return NextResponse.json({ error: 'Blocked' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const fileId = searchParams.get('fileId')

    if (!fileId) {
      return NextResponse.json({ error: 'fileId is required' }, { status: 400 })
    }

    const fileAsset = await prisma.fileAsset.findUnique({
      where: { id: fileId },
      include: { tenant: true }
    })

    if (!fileAsset || fileAsset.deletedAt) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 })
    }

    // Access Check
    let hasAccess = false
    const memberships = await prisma.membership.findMany({
      where: { userId: user.id, active: true },
      include: { tenant: true, roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } }
    })

    const isClientMember = memberships.some(m => m.tenantId === fileAsset.tenantId && m.tenant.kind === 'CLIENT')
    const isStaff = memberships.some(m => m.tenant.kind === 'INTERNAL')

    if (fileAsset.visibility === 'PORTFOLIO_PUBLIC') {
      hasAccess = true // Anyone logged in (or not, but here we require session)
    } else if (fileAsset.visibility === 'CLIENT_DELIVERABLE') {
      if (isClientMember || isStaff) hasAccess = true
    } else if (fileAsset.visibility === 'STAFF_INTERNAL') {
      if (isStaff) hasAccess = true
    } else if (fileAsset.visibility === 'PRIVATE') {
      if (isStaff) hasAccess = true // For now staff can see private, or maybe restrict further if needed
    }

    if (!hasAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    // Audit Event for download
    await prisma.auditEvent.create({
      data: {
        eventType: 'FILE_DOWNLOADED',
        actorUserId: user.id,
        tenantId: fileAsset.tenantId,
        resourceType: 'FileAsset',
        resourceId: fileAsset.id,
        success: true
      }
    })

    if (process.env.NODE_ENV === 'production') {
      const signedUrl = await storage.getSignedDownloadUrl(fileAsset.storageKey, 3600)
      return NextResponse.redirect(signedUrl)
    } else {
      const file = await storage.download(fileAsset.storageKey)
      if (!file) {
        return NextResponse.json({ error: 'File data missing from storage' }, { status: 404 })
      }

      return new NextResponse(file.body as any, {
        status: 200,
        headers: {
          'Content-Type': fileAsset.mimeType,
          'Content-Disposition': `attachment; filename="${encodeURIComponent(fileAsset.filename)}"`,
          'Cache-Control': 'private, max-age=3600'
        }
      })
    }
  } catch (error: unknown) {
    console.error('Download Error:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
