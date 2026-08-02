import fs from 'fs/promises'
import path from 'path'
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

export interface StorageProvider {
  upload(key: string, body: Buffer, mimeType: string): Promise<void>
  getSignedDownloadUrl(key: string, expiresInSeconds: number): Promise<string>
  getSignedUploadUrl(key: string, mimeType: string, expiresInSeconds: number): Promise<string>
  delete(key: string): Promise<void>
  download(key: string): Promise<{ body: Buffer, mimeType: string } | null>
}

export class S3StorageProvider implements StorageProvider {
  private s3: S3Client
  private bucket: string

  constructor() {
    if (!process.env.S3_BUCKET || !process.env.S3_REGION || !process.env.S3_ACCESS_KEY_ID || !process.env.S3_SECRET_ACCESS_KEY) {
      throw new Error('PRODUCTION_CONFIGURATION_ERROR: Missing S3 credentials or bucket configuration.')
    }
    
    this.bucket = process.env.S3_BUCKET
    const forcePathStyle = process.env.S3_FORCE_PATH_STYLE === 'true'

    this.s3 = new S3Client({
      region: process.env.S3_REGION, // "auto" for R2
      endpoint: process.env.S3_ENDPOINT || undefined, // Required for R2/MinIO, optional for AWS S3
      forcePathStyle, // Required for MinIO
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
      }
    })
  }

  async upload(key: string, body: Buffer, mimeType: string): Promise<void> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: body,
      ContentType: mimeType,
    })
    await this.s3.send(command)
  }

  async getSignedDownloadUrl(key: string, expiresInSeconds: number): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    })
    return getSignedUrl(this.s3, command, { expiresIn: expiresInSeconds })
  }

  async getSignedUploadUrl(key: string, mimeType: string, expiresInSeconds: number): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: mimeType,
    })
    return getSignedUrl(this.s3, command, { expiresIn: expiresInSeconds })
  }

  async delete(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    })
    await this.s3.send(command)
  }

  async download(key: string): Promise<{ body: Buffer, mimeType: string } | null> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })
      const response = await this.s3.send(command)
      if (!response.Body) return null
      
      const byteArray = await response.Body.transformToByteArray()
      return { 
        body: Buffer.from(byteArray), 
        mimeType: response.ContentType || 'application/octet-stream' 
      }
    } catch (_e) {
      return null
    }
  }
}

export class LocalFsStorageProvider implements StorageProvider {
  private baseDir = path.join(process.cwd(), '.storage')

  constructor() {
    const env = process.env.APP_ENV || process.env.NODE_ENV
    if (env === 'production' || env === 'preview') {
      throw new Error(`PRODUCTION_CONFIGURATION_ERROR: LocalFsStorageProvider cannot be used in ${env}.`)
    }
    fs.mkdir(this.baseDir, { recursive: true }).catch(console.error)
  }

  async upload(key: string, body: Buffer, _mimeType: string): Promise<void> {
    const filePath = path.join(this.baseDir, key.replace(/[^a-zA-Z0-9-_./]/g, ''))
    await fs.mkdir(path.dirname(filePath), { recursive: true })
    await fs.writeFile(filePath, body)
  }

  async getSignedDownloadUrl(key: string, _expiresInSeconds: number): Promise<string> {
    return `/api/files/download?key=${encodeURIComponent(key)}`
  }

  async getSignedUploadUrl(key: string, _mimeType: string, _expiresInSeconds: number): Promise<string> {
    return `/api/files/upload?key=${encodeURIComponent(key)}`
  }

  async delete(key: string): Promise<void> {
    const filePath = path.join(this.baseDir, key.replace(/[^a-zA-Z0-9-_./]/g, ''))
    try {
      await fs.unlink(filePath)
    } catch (_e) {}
  }

  async download(key: string): Promise<{ body: Buffer, mimeType: string } | null> {
    const filePath = path.join(this.baseDir, key.replace(/[^a-zA-Z0-9-_./]/g, ''))
    try {
      const body = await fs.readFile(filePath)
      return { body, mimeType: 'application/octet-stream' }
    } catch (_e) {
      return null
    }
  }
}

export class InMemoryStorageProvider implements StorageProvider {
  private store = new Map<string, { body: Buffer, mimeType: string }>()

  constructor() {
    const env = process.env.APP_ENV || process.env.NODE_ENV
    if (env === 'production' || env === 'preview') {
      throw new Error(`PRODUCTION_CONFIGURATION_ERROR: InMemoryStorageProvider cannot be used in ${env}.`)
    }
  }

  async upload(key: string, body: Buffer, mimeType: string): Promise<void> {
    this.store.set(key, { body, mimeType })
  }

  async getSignedDownloadUrl(key: string, _expiresInSeconds: number): Promise<string> {
    return `/api/files/download?key=${encodeURIComponent(key)}`
  }

  async getSignedUploadUrl(key: string, _mimeType: string, _expiresInSeconds: number): Promise<string> {
    return `/api/files/upload?key=${encodeURIComponent(key)}`
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key)
  }

  async download(key: string): Promise<{ body: Buffer, mimeType: string } | null> {
    return this.store.get(key) || null
  }
}

export function createStorageProvider(): StorageProvider {
  const env = process.env.APP_ENV || process.env.NODE_ENV
  const provider = process.env.STORAGE_PROVIDER

  if (env === 'production' || env === 'preview') {
    if (provider !== 's3') {
      throw new Error(`PRODUCTION_CONFIGURATION_ERROR: STORAGE_PROVIDER must be "s3" in ${env}.`)
    }
    return new S3StorageProvider()
  }

  if (env === 'test') {
    return new InMemoryStorageProvider()
  }

  return new LocalFsStorageProvider()
}

// We use a proxy here to avoid throwing configuration errors during `next build` static analysis.
export const storage: StorageProvider = new Proxy({} as StorageProvider, {
  get(target, prop) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!(target as any).__instance) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (target as any).__instance = createStorageProvider()
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return ((target as any).__instance as any)[prop]
  }
})
