import { NextRequest, NextResponse } from 'next/server'
import { requireClientPortalContext } from '@/modules/auth/application/portal-context'
import { prisma } from '@/lib/db/prisma'
import { storage } from '@/modules/files/infrastructure/storage'
import { randomUUID } from 'crypto'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // docx
])

// Basic magic byte signatures for common types
const MAGIC_BYTES: Record<string, number[][]> = {
  'image/jpeg': [[0xFF, 0xD8, 0xFF]],
  'image/png': [[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]],
  'image/webp': [[0x52, 0x49, 0x46, 0x46]], // RIFF
  'application/pdf': [[0x25, 0x50, 0x44, 0x46, 0x2D]], // %PDF-
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [[0x50, 0x4B, 0x03, 0x04]], // PK.. (ZIP format used by DOCX)
}

function checkMagicBytes(buffer: Buffer, mimeType: string): boolean {
  const signatures = MAGIC_BYTES[mimeType]
  if (!signatures) return true // If we don't have a signature for it, we rely on mime type (or could reject)
  
  for (const sig of signatures) {
    let match = true
    for (let i = 0; i < sig.length; i++) {
      if (buffer[i] !== sig[i]) {
        match = false
        break
      }
    }
    if (match) return true
  }
  return false
}

export async function POST(req: NextRequest) {
  try {
    const { tenant, user } = await requireClientPortalContext()

    const formData = await req.formData()
    const file = formData.get('file') as File | null
    const _purpose = formData.get('purpose') as string || 'GENERAL'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File size exceeds 10MB limit' }, { status: 400 })
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json({ error: 'Unsupported file type' }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    if (!checkMagicBytes(buffer, file.type)) {
      return NextResponse.json({ error: 'File content does not match its type' }, { status: 400 })
    }

    const objectKey = `${tenant.id}/${randomUUID()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
    
    // Upload to storage
    await storage.upload(objectKey, buffer, file.type)

    // Save FileAsset record
    const fileAsset = await prisma.fileAsset.create({
      data: {
        tenantId: tenant.id,
        storageKey: objectKey,
        filename: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
      }
    })

    // Audit Event
    await prisma.auditEvent.create({
      data: {
        eventType: 'FILE_UPLOADED',
        actorUserId: user.id,
        tenantId: tenant.id,
        resourceType: 'FileAsset',
        resourceId: fileAsset.id,
        success: true,
        metadata: {
          originalName: file.name,
          sizeBytes: file.size,
          mimeType: file.type
        }
      }
    })

    return NextResponse.json({ 
      success: true, 
      fileId: fileAsset.id,
      originalName: file.name
    })

  } catch (error: unknown) {
    console.error('Upload Error:', error)
    if ((error instanceof Error ? error.message : String(error)) === 'NEXT_REDIRECT') {
      throw error
    }
    if ((error instanceof Error ? error.message : String(error)) === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
