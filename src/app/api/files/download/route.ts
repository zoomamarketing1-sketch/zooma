import { NextRequest, NextResponse } from 'next/server'
import { requireClientPortalContext } from '@/modules/auth/application/portal-context'
import { prisma } from '@/lib/db/prisma'
import { storage } from '@/modules/files/infrastructure/storage'

export async function GET(req: NextRequest) {
  try {
    const { tenant, user } = await requireClientPortalContext()

    const { searchParams } = new URL(req.url)
    const fileId = searchParams.get('fileId')

    if (!fileId) {
      return NextResponse.json({ error: 'fileId is required' }, { status: 400 })
    }

    // Tenant Isolation Check
    const fileAsset = await prisma.fileAsset.findUnique({
      where: { id: fileId }
    })

    if (!fileAsset || fileAsset.tenantId !== tenant.id || fileAsset.deletedAt) {
      return NextResponse.json({ error: 'File not found or access denied' }, { status: 404 })
    }

    // Audit Event for download
    await prisma.auditEvent.create({
      data: {
        eventType: 'FILE_DOWNLOADED',
        actorUserId: user.id,
        tenantId: tenant.id,
        resourceType: 'FileAsset',
        resourceId: fileAsset.id,
        success: true
      }
    })

    // In a production S3 scenario, this would redirect to a pre-signed URL.
    // For development, we'll fetch the file from the local storage adapter and return it.
    if (process.env.NODE_ENV === 'production') {
      const signedUrl = await storage.getSignedDownloadUrl(fileAsset.storageKey, 3600)
      return NextResponse.redirect(signedUrl)
    } else {
      const file = await storage.download(fileAsset.storageKey)
      if (!file) {
        return NextResponse.json({ error: 'File data missing from storage' }, { status: 404 })
      }

      return new NextResponse(file.body as any /* eslint-disable-line @typescript-eslint/no-explicit-any */, {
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
    if ((error instanceof Error ? error.message : String(error)) === 'NEXT_REDIRECT') {
      throw error
    }
    if ((error instanceof Error ? error.message : String(error)) === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
