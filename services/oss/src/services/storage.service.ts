import type { Buffer } from 'node:buffer'
import type { OssServiceConfig } from '../config'
import { randomUUID } from 'node:crypto'
import { createWriteStream, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { Inject, Injectable } from '@nestjs/common'
import { OSS_CONFIG } from '../common/constants'

export interface StoredFile {
  id: string
  mimeType: string
  originalName: string
  size: number
  url: string
}

const DATE_SEPARATOR_RE = /-/g
const TRAILING_SLASH_RE = /\/$/u

const MIME_TO_EXT: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/gif': '.gif',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/svg+xml': '.svg',
  'image/webp': '.webp',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
}

function buildObjectKey(fileId: string, ext: string) {
  const datePrefix = new Date().toISOString().slice(0, 10).replace(DATE_SEPARATOR_RE, '/')
  return `${datePrefix}/${fileId}${ext}`
}

@Injectable()
export class StorageService {
  private s3Client: S3Client | null = null

  constructor(@Inject(OSS_CONFIG) private readonly config: OssServiceConfig) {
    if (config.storageMode === 's3' && config.s3Endpoint) {
      this.s3Client = new S3Client({
        credentials: {
          accessKeyId: config.s3AccessKey,
          secretAccessKey: config.s3SecretKey,
        },
        endpoint: config.s3Endpoint,
        forcePathStyle: config.s3ForcePathStyle,
        region: config.s3Region,
      })
    }
  }

  getExtForMime(mimeType: string, originalName: string): string {
    if (MIME_TO_EXT[mimeType]) {
      return MIME_TO_EXT[mimeType]
    }
    const dotIndex = originalName.lastIndexOf('.')
    if (dotIndex > 0) {
      return originalName.slice(dotIndex)
    }
    return '.bin'
  }

  async store(params: {
    buffer: Buffer
    mimeType: string
    originalName: string
  }): Promise<StoredFile> {
    const fileId = randomUUID()
    const ext = this.getExtForMime(params.mimeType, params.originalName)
    const objectKey = buildObjectKey(fileId, ext)

    if (this.config.storageMode === 's3' && this.s3Client) {
      return this.storeToS3(fileId, objectKey, params)
    }
    return this.storeToLocal(fileId, objectKey, params)
  }

  private async storeToS3(fileId: string, objectKey: string, params: {
    buffer: Buffer
    mimeType: string
    originalName: string
  }): Promise<StoredFile> {
    await this.s3Client!.send(new PutObjectCommand({
      Body: params.buffer,
      Bucket: this.config.s3Bucket,
      ContentType: params.mimeType,
      Key: objectKey,
    }))

    const publicBase = this.config.s3PublicBaseUrl.replace(TRAILING_SLASH_RE, '')
    return {
      id: fileId,
      mimeType: params.mimeType,
      originalName: params.originalName,
      size: params.buffer.length,
      url: `${publicBase}/${objectKey}`,
    }
  }

  private async storeToLocal(fileId: string, objectKey: string, params: {
    buffer: Buffer
    mimeType: string
    originalName: string
  }): Promise<StoredFile> {
    const uploadDir = join(this.config.localUploadDir, objectKey.split('/').slice(0, -1).join('/'))

    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true })
    }

    const fileName = objectKey.split('/').pop()!
    const filePath = join(uploadDir, fileName)

    await new Promise<void>((resolve, reject) => {
      const writeStream = createWriteStream(filePath)
      const readable = Readable.from(params.buffer)
      readable.pipe(writeStream)
      writeStream.on('finish', resolve)
      writeStream.on('error', reject)
    })

    const urlPrefix = this.config.localUrlPrefix.replace(TRAILING_SLASH_RE, '')
    return {
      id: fileId,
      mimeType: params.mimeType,
      originalName: params.originalName,
      size: params.buffer.length,
      url: `${urlPrefix}/${objectKey}`,
    }
  }
}
