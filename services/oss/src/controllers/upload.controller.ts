import type { Request, Response } from 'express'
import type { OssServiceConfig } from '../config'
import type { StorageService } from '../services/storage.service'
import { Buffer } from 'node:buffer'
import { All, Controller, Inject, Req, Res } from '@nestjs/common'
import Busboy from 'busboy'
import { OSS_CONFIG, STORAGE_SERVICE } from '../common/constants'

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/gif',
  'image/jpeg',
  'image/png',
  'image/svg+xml',
  'image/webp',
  'video/mp4',
  'video/webm',
])

interface HttpErrorPayload {
  code: string
  message: string
  statusCode: number
}

interface ParsedFile {
  buffer: Buffer
  mimeType: string
  originalName: string
}

function createHttpError(statusCode: number, code: string, message: string): HttpErrorPayload {
  return { code, message, statusCode }
}

function writeJson(response: Response, statusCode: number, data: unknown) {
  response.status(statusCode).json(data)
}

function writeError(response: Response, statusCode: number, code: string, message: string) {
  response.status(statusCode).json({ error: code, message })
}

@Controller()
export class UploadController {
  constructor(
    @Inject(OSS_CONFIG) private readonly config: OssServiceConfig,
    @Inject(STORAGE_SERVICE) private readonly storageService: StorageService,
  ) {}

  @All('api/v1/*path')
  async handleAll(@Req() req: Request, @Res() res: Response) {
    const url = new URL(req.originalUrl ?? req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
    const pathname = url.pathname
    const method = req.method

    if (method === 'POST' && pathname === '/api/v1/upload') {
      return this.handleUpload(req, res)
    }

    writeError(res, 404, 'NOT_FOUND', 'Not Found')
  }

  private async handleUpload(req: Request, res: Response) {
    try {
      const userId = req.headers['x-user-id'] as string | undefined
      if (!userId) {
        writeError(res, 401, 'UNAUTHORIZED', '需要登录后访问')
        return
      }

      const contentType = req.headers['content-type'] ?? ''
      if (!contentType.startsWith('multipart/form-data')) {
        writeError(res, 400, 'INVALID_CONTENT_TYPE', '仅支持 multipart/form-data')
        return
      }

      const parsed = await this.parseMultipart(req)

      if (parsed.length === 0) {
        writeError(res, 400, 'NO_FILE', '请选择要上传的文件')
        return
      }

      const results = []
      for (const file of parsed) {
        const stored = await this.storageService.store({
          buffer: file.buffer,
          mimeType: file.mimeType,
          originalName: file.originalName,
        })
        results.push(stored)
      }

      writeJson(res, 200, { data: { files: results } })
    }
    catch (error: unknown) {
      if (error && typeof error === 'object' && 'statusCode' in error) {
        const httpErr = error as HttpErrorPayload
        writeError(res, httpErr.statusCode, httpErr.code, httpErr.message)
        return
      }
      const message = error instanceof Error ? error.message : 'Unknown error'
      writeError(res, 500, 'INTERNAL_SERVER_ERROR', message)
    }
  }

  private parseMultipart(request: Request): Promise<ParsedFile[]> {
    const maxFileSize = this.config.maxFileSize
    const maxFiles = this.config.maxFiles

    return new Promise((resolve, reject) => {
      const files: ParsedFile[] = []
      let fileCount = 0
      let hasError = false

      const busboy = Busboy({
        headers: request.headers,
        limits: {
          fileSize: maxFileSize,
          files: maxFiles,
        },
      })

      busboy.on('file', (_fieldname, file, info) => {
        if (hasError) {
          file.resume()
          return
        }

        const { filename: originalName, mimeType } = info
        fileCount++

        if (!ALLOWED_MIME_TYPES.has(mimeType)) {
          hasError = true
          file.resume()
          reject(createHttpError(400, 'INVALID_FILE_TYPE', `不支持的文件类型: ${mimeType}`))
          return
        }

        const chunks: Buffer[] = []

        file.on('data', (chunk: Buffer) => {
          chunks.push(chunk)
        })

        file.on('limit', () => {
          hasError = true
          reject(createHttpError(413, 'FILE_TOO_LARGE', `文件大小超过 ${maxFileSize / 1024 / 1024}MB 限制`))
        })

        file.on('end', () => {
          if (!hasError) {
            files.push({
              buffer: Buffer.concat(chunks),
              mimeType,
              originalName: originalName || `file_${fileCount}`,
            })
          }
        })
      })

      busboy.on('filesLimit', () => {
        if (!hasError) {
          hasError = true
          reject(createHttpError(400, 'TOO_MANY_FILES', `最多上传 ${maxFiles} 个文件`))
        }
      })

      busboy.on('finish', () => {
        if (!hasError) {
          if (fileCount === 0) {
            reject(createHttpError(400, 'NO_FILE', '请选择要上传的文件'))
          }
          else {
            resolve(files)
          }
        }
      })

      busboy.on('error', (err: unknown) => {
        if (!hasError) {
          hasError = true
          const msg = err instanceof Error ? err.message : 'Unknown error'
          reject(createHttpError(500, 'UPLOAD_FAILED', `上传解析失败: ${msg}`))
        }
      })

      request.pipe(busboy)
    })
  }
}
