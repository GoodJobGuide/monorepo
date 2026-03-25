import type { ForgotPasswordBody, LoginBody, RegisterBody } from './types'
import { createHttpError } from '../http'
import { assertPasswordAnonymousHash } from './crypto'

const usernameRegex = /^[a-z][a-z0-9]{7,19}$/i
const whitespacePattern = /\s/u

function ensureString(value: unknown, fieldName: string) {
  if (typeof value !== 'string') {
    throw createHttpError(400, 'INVALID_REQUEST', `${fieldName} 必须是字符串`)
  }
  return value.trim()
}

function ensureEmail(value: string, fieldName: string) {
  if (whitespacePattern.test(value)) {
    throw createHttpError(400, 'INVALID_REQUEST', `${fieldName} 不是有效邮箱`)
  }

  const [local, domain, extra] = value.split('@')
  if (!local || !domain || extra !== undefined) {
    throw createHttpError(400, 'INVALID_REQUEST', `${fieldName} 不是有效邮箱`)
  }
  if (domain.startsWith('.') || domain.endsWith('.')) {
    throw createHttpError(400, 'INVALID_REQUEST', `${fieldName} 不是有效邮箱`)
  }
  if (!domain.includes('.')) {
    throw createHttpError(400, 'INVALID_REQUEST', `${fieldName} 不是有效邮箱`)
  }
}

export function parseLoginBody(body: unknown): LoginBody {
  if (!body || typeof body !== 'object') {
    throw createHttpError(400, 'INVALID_REQUEST', '请求体不能为空')
  }

  const source = body as Record<string, unknown>
  const account = ensureString(source.account, 'account')
  const passwordAnonymousHash = ensureString(source.passwordAnonymousHash, 'passwordAnonymousHash').toLowerCase()

  if (!account) {
    throw createHttpError(400, 'INVALID_REQUEST', '请输入用户名或邮箱')
  }

  try {
    assertPasswordAnonymousHash(passwordAnonymousHash)
  }
  catch (error) {
    throw createHttpError(400, 'INVALID_REQUEST', error instanceof Error ? error.message : '无效密码摘要')
  }

  const password = typeof source.password === 'string' ? source.password : undefined

  return {
    account,
    password,
    passwordAnonymousHash,
  }
}

export function parseRegisterBody(body: unknown): RegisterBody {
  if (!body || typeof body !== 'object') {
    throw createHttpError(400, 'INVALID_REQUEST', '请求体不能为空')
  }

  const source = body as Record<string, unknown>
  const username = ensureString(source.username, 'username')
  const nickname = ensureString(source.nickname, 'nickname')
  const email = ensureString(source.email, 'email').toLowerCase()
  const passwordAnonymousHash = ensureString(source.passwordAnonymousHash, 'passwordAnonymousHash').toLowerCase()

  if (!usernameRegex.test(username)) {
    throw createHttpError(400, 'INVALID_REQUEST', '用户名需字母开头，8-20 位字母或数字')
  }
  if (!nickname || nickname.length < 2 || nickname.length > 20) {
    throw createHttpError(400, 'INVALID_REQUEST', '用户名称长度需在 2-20 之间')
  }
  ensureEmail(email, 'email')

  try {
    assertPasswordAnonymousHash(passwordAnonymousHash)
  }
  catch (error) {
    throw createHttpError(400, 'INVALID_REQUEST', error instanceof Error ? error.message : '无效密码摘要')
  }

  return {
    email,
    nickname,
    passwordAnonymousHash,
    username,
  }
}

export function parseForgotPasswordBody(body: unknown): ForgotPasswordBody {
  if (!body || typeof body !== 'object') {
    throw createHttpError(400, 'INVALID_REQUEST', '请求体不能为空')
  }

  const source = body as Record<string, unknown>
  const account = ensureString(source.account, 'account')
  const email = ensureString(source.email, 'email').toLowerCase()
  const passwordAnonymousHash = ensureString(source.passwordAnonymousHash, 'passwordAnonymousHash').toLowerCase()

  if (!account) {
    throw createHttpError(400, 'INVALID_REQUEST', '请输入用户名或邮箱')
  }
  ensureEmail(email, 'email')

  try {
    assertPasswordAnonymousHash(passwordAnonymousHash)
  }
  catch (error) {
    throw createHttpError(400, 'INVALID_REQUEST', error instanceof Error ? error.message : '无效密码摘要')
  }

  return {
    account,
    email,
    passwordAnonymousHash,
  }
}
