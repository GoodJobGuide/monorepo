import process from 'node:process'
import { loadLocalEnvFiles } from './env'

loadLocalEnvFiles()

export interface OssServiceConfig {
  corsAllowPrivateNetwork: boolean
  host: string
  maxFileSize: number
  maxFiles: number
  port: number
  s3AccessKey: string
  s3Bucket: string
  s3Endpoint: string
  s3ForcePathStyle: boolean
  s3PublicBaseUrl: string
  s3Region: string
  s3SecretKey: string
  storageMode: 'local' | 's3'
  localUploadDir: string
  localUrlPrefix: string
}

function readPort() {
  const port = Number(process.env.PORT ?? process.env.OSS_SERVICE_PORT ?? '14400')
  return Number.isFinite(port) ? port : 14400
}

function readNumber(value: string | undefined, fallback: number) {
  if (!value) {
    return fallback
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

function readBoolean(value: string | undefined, fallback: boolean) {
  if (!value) {
    return fallback
  }
  return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase())
}

function readStorageMode(): 'local' | 's3' {
  const raw = process.env.OSS_STORAGE_MODE?.trim().toLowerCase()
  if (raw === 's3') {
    return 's3'
  }
  return 'local'
}

export function getOssServiceConfig(): OssServiceConfig {
  return {
    corsAllowPrivateNetwork: readBoolean(process.env.CORS_ALLOW_PRIVATE_NETWORK, true),
    host: process.env.HOST ?? process.env.OSS_SERVICE_HOST ?? '0.0.0.0',
    maxFileSize: readNumber(process.env.OSS_MAX_FILE_SIZE, 20 * 1024 * 1024),
    maxFiles: readNumber(process.env.OSS_MAX_FILES, 10),
    port: readPort(),
    s3AccessKey: process.env.RUSTFS_ACCESS_KEY?.trim() ?? '',
    s3Bucket: process.env.RUSTFS_BUCKET?.trim() ?? 'goodjob-oss',
    s3Endpoint: process.env.RUSTFS_ENDPOINT?.trim() ?? '',
    s3ForcePathStyle: readBoolean(process.env.RUSTFS_FORCE_PATH_STYLE, true),
    s3PublicBaseUrl: process.env.RUSTFS_PUBLIC_BASE_URL?.trim() ?? '',
    s3Region: process.env.RUSTFS_REGION?.trim() ?? 'auto',
    s3SecretKey: process.env.RUSTFS_SECRET_KEY?.trim() ?? '',
    storageMode: readStorageMode(),
    localUploadDir: process.env.OSS_LOCAL_UPLOAD_DIR ?? `${process.cwd()}/uploads`,
    localUrlPrefix: process.env.OSS_LOCAL_URL_PREFIX ?? '/uploads',
  }
}
