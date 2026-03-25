import { ref } from 'vue'

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'video/mp4',
  'video/webm',
  'audio/webm',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
])

const MAX_SIZE = 20 * 1024 * 1024 // 20MB

interface UploadResult {
  url: string
  filename: string
  size: number
  mimeType: string
}

export function useUpload(gatewayUrl: string) {
  const isUploading = ref(false)
  const progress = ref(0)

  function upload(file: File): Promise<UploadResult> {
    return new Promise((resolve, reject) => {
      // Validate MIME type — check prefix for image/*
      const isAllowed = ALLOWED_MIME_TYPES.has(file.type) || file.type.startsWith('image/')
      if (!isAllowed) {
        reject(new Error(`不支持的文件类型: ${file.type}`))
        return
      }

      if (file.size > MAX_SIZE) {
        reject(new Error(`文件大小超过限制（最大 20MB）`))
        return
      }

      const formData = new FormData()
      formData.append('file', file)

      const xhr = new XMLHttpRequest()

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          progress.value = Math.round((e.loaded / e.total) * 100)
        }
      }

      xhr.onload = () => {
        isUploading.value = false
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText) as {
              data?: {
                files?: Array<{ url: string, originalName: string, size: number, mimeType: string }>
                url?: string
                filename?: string
                size?: number
                mimeType?: string
              }
            }
            // Server returns { data: { files: [...] } }
            const inner = data.data
            const fileEntry = inner?.files?.[0]
            resolve({
              url: fileEntry?.url ?? inner?.url ?? '',
              filename: fileEntry?.originalName ?? inner?.filename ?? file.name,
              size: fileEntry?.size ?? inner?.size ?? file.size,
              mimeType: fileEntry?.mimeType ?? inner?.mimeType ?? file.type,
            })
          }
          catch {
            reject(new Error('上传响应解析失败'))
          }
        }
        else {
          reject(new Error(`上传失败: ${xhr.status}`))
        }
      }

      xhr.onerror = () => {
        isUploading.value = false
        reject(new Error('网络错误，上传失败'))
      }

      xhr.onabort = () => {
        isUploading.value = false
        reject(new Error('上传已取消'))
      }

      isUploading.value = true
      progress.value = 0

      xhr.open('POST', `${gatewayUrl}/oss/api/v1/upload`)
      xhr.withCredentials = true
      xhr.send(formData)
    })
  }

  return { isUploading, progress, upload }
}
