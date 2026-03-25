import { Buffer } from 'node:buffer'
import { createHash, createHmac, hkdfSync, randomBytes } from 'node:crypto'

const anonymousInfo = Buffer.from('goodjob.community.anonymous.v1', 'utf8')
const hashRegex = /^[a-f0-9]{64}$/i

export function assertPasswordAnonymousHash(value: string) {
  if (!hashRegex.test(value)) {
    throw new Error('password_anonymous_hash 格式不正确，应为 64 位十六进制字符串')
  }
}

export function deriveAnonymousId(params: {
  passwordAnonymousHash: string
  userId: string
  userSalt: string
}) {
  const inputKey = Buffer.from(params.passwordAnonymousHash.toLowerCase(), 'utf8')
  const salt = Buffer.from(params.userSalt, 'utf8')
  const derived = hkdfSync('sha256', inputKey, salt, anonymousInfo, 32)
  const digest = createHmac('sha256', Buffer.from(derived))
    .update(params.userId, 'utf8')
    .digest('hex')
  return digest.slice(0, 16)
}

export function hashToken(value: string) {
  return createHash('sha256').update(value, 'utf8').digest('hex')
}

export function createOpaqueToken(prefix: string) {
  const token = randomBytes(32).toString('base64url')
  return `${prefix}_${token}`
}

export function createNumericCode(length = 6) {
  const digits = '0123456789'
  return Array.from(randomBytes(length), byte => digits[byte % digits.length]).join('')
}

export function createCaptchaText(length = 4) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from(randomBytes(length), byte => chars[byte % chars.length]).join('')
}

export function derivePasswordAnonymousHash(password: string, frontendSalt: string) {
  return createHash('sha256').update(`${password}${frontendSalt}`, 'utf8').digest('hex')
}
