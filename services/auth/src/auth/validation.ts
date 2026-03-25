import type {
  AuthCenterCircleNotificationFrequency,
  AuthCenterGender,
  AuthCenterThemeMode,
  AuthCenterVisibility,
} from '@goodjob/db'
import type { EmailCodePurpose } from './challenges'
import type {
  AccountUpdateBody,
  BlockUserBody,
  BrowseHistoryTrackBody,
  ChangeEmailBody,
  ChangePasswordBody,
  DeleteAccountBody,
  ForgotPasswordBody,
  LoginBody,
  NotificationUpdateBody,
  PreferenceUpdateBody,
  PrivacyUpdateBody,
  ProfileUpdateBody,
  RegisterBody,
  ResetPasswordBody,
  SendCodeBody,
  TwoFactorLoginBody,
  TwoFactorToggleBody,
} from './types'

import { normalizeLanguageCode } from '@goodjob/db'
import { createHttpError } from '../http'
import { assertPasswordAnonymousHash } from './crypto'

const usernameRegex = /^[a-z][a-z0-9]{7,19}$/i
const whitespacePattern = /\s/u
const authVisibilityValues = new Set<AuthCenterVisibility>(['public', 'followers', 'private'])
const notificationFrequencyValues = new Set<AuthCenterCircleNotificationFrequency>(['all', 'new_posts', 'none'])
const themeModeValues = new Set<AuthCenterThemeMode>(['system', 'light', 'dark'])
const genderValues = new Set<AuthCenterGender>(['male', 'female', 'unspecified'])
const maxAvatarValueLength = 256 * 1024
const sendCodePurposes = new Set<EmailCodePurpose>([
  'register',
  'forgot_password',
  'change_email',
  'enable_two_factor',
  'disable_two_factor',
  'password_reset',
  'delete_account',
])

function ensureObject(value: unknown, message = '请求体不能为空') {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw createHttpError(400, 'INVALID_REQUEST', message)
  }
  return value as Record<string, unknown>
}

function ensureString(value: unknown, fieldName: string) {
  if (typeof value !== 'string') {
    throw createHttpError(400, 'INVALID_REQUEST', `${fieldName} 必须是字符串`)
  }
  return value.trim()
}

function optionalString(value: unknown) {
  if (value === null || value === undefined) {
    return null
  }
  if (typeof value !== 'string') {
    throw createHttpError(400, 'INVALID_REQUEST', '字段必须是字符串')
  }
  const normalized = value.trim()
  return normalized || null
}

function optionalUrl(value: unknown, fieldName: string) {
  const str = optionalString(value)
  if (!str) {
    return null
  }
  if (!str.startsWith('https://') && !str.startsWith('http://')) {
    throw createHttpError(400, 'INVALID_REQUEST', `${fieldName} 必须是 http:// 或 https:// 开头的链接`)
  }
  return str
}

function ensureBoolean(value: unknown, fieldName: string) {
  if (typeof value !== 'boolean') {
    throw createHttpError(400, 'INVALID_REQUEST', `${fieldName} 必须是布尔值`)
  }
  return value
}

function ensureEmail(value: string, fieldName: string) {
  if (whitespacePattern.test(value)) {
    throw createHttpError(400, 'INVALID_REQUEST', `${fieldName} 不是有效邮箱`)
  }

  const [local, domain, extra] = value.split('@')
  if (!local || !domain || extra !== undefined || domain.startsWith('.') || domain.endsWith('.') || !domain.includes('.')) {
    throw createHttpError(400, 'INVALID_REQUEST', `${fieldName} 不是有效邮箱`)
  }
}

function ensureUsername(value: string) {
  if (!usernameRegex.test(value)) {
    throw createHttpError(400, 'INVALID_REQUEST', '用户名需字母开头，8-20 位字母或数字')
  }
}

function ensurePassword(password: string) {
  if (password.length < 12 || password.length > 20) {
    throw createHttpError(400, 'INVALID_REQUEST', '密码长度需为 12-20 位')
  }
  if (whitespacePattern.test(password)) {
    throw createHttpError(400, 'INVALID_REQUEST', '密码不能包含空白字符')
  }
}

function parsePasswordInput(
  source: Record<string, unknown>,
  params: {
    hashField?: string
    passwordField?: string
    required?: boolean
    skipLengthCheck?: boolean
  } = {},
) {
  const passwordField = params.passwordField ?? 'password'
  const hashField = params.hashField ?? 'passwordAnonymousHash'
  const passwordValue = source[passwordField]
  const hashValue = source[hashField]

  const password = typeof passwordValue === 'string' ? passwordValue : undefined
  const passwordAnonymousHash = typeof hashValue === 'string' ? hashValue.trim().toLowerCase() : undefined

  if (!password && !passwordAnonymousHash) {
    if (params.required === false) {
      return {}
    }
    throw createHttpError(400, 'INVALID_REQUEST', `${passwordField} 或 ${hashField} 至少提供一个`)
  }

  if (password && !params.skipLengthCheck) {
    ensurePassword(password)
  }

  if (passwordAnonymousHash) {
    try {
      assertPasswordAnonymousHash(passwordAnonymousHash)
    }
    catch (error) {
      throw createHttpError(400, 'INVALID_REQUEST', error instanceof Error ? error.message : '无效密码摘要')
    }
  }

  return {
    ...(password ? { password } : {}),
    ...(passwordAnonymousHash ? { passwordAnonymousHash } : {}),
  }
}

function ensureEnum<T extends string>(value: unknown, allowed: Set<T>, fieldName: string): T {
  if (typeof value !== 'string' || !allowed.has(value as T)) {
    throw createHttpError(400, 'INVALID_REQUEST', `${fieldName} 非法`)
  }
  return value as T
}

function parseSocialLinks(value: unknown) {
  const source = ensureObject(value ?? {}, 'socialLinks 必须是对象')
  return {
    reddit: optionalUrl(source.reddit, 'Reddit 链接'),
    twitter: optionalUrl(source.twitter, 'Twitter 链接'),
    xiaohongshu: optionalUrl(source.xiaohongshu, '小红书链接'),
    youtube: optionalUrl(source.youtube, 'YouTube 链接'),
  }
}

function parseActivityVisibility(value: unknown): PrivacyUpdateBody['activityVisibility'] {
  const source = ensureObject(value ?? {}, 'activityVisibility 必须是对象')
  return {
    commentFavorites: ensureEnum(source.commentFavorites, authVisibilityValues, 'commentFavorites'),
    commentLikes: ensureEnum(source.commentLikes, authVisibilityValues, 'commentLikes'),
    commentReplies: ensureEnum(source.commentReplies, authVisibilityValues, 'commentReplies'),
    followCircles: ensureEnum(source.followCircles, authVisibilityValues, 'followCircles'),
    followCompanies: ensureEnum(source.followCompanies, authVisibilityValues, 'followCompanies'),
    followUsers: ensureEnum(source.followUsers, authVisibilityValues, 'followUsers'),
    followers: ensureEnum(source.followers, authVisibilityValues, 'followers'),
    following: ensureEnum(source.following, authVisibilityValues, 'following'),
    postComments: ensureEnum(source.postComments, authVisibilityValues, 'postComments'),
    postFavorites: ensureEnum(source.postFavorites, authVisibilityValues, 'postFavorites'),
    postLikes: ensureEnum(source.postLikes, authVisibilityValues, 'postLikes'),
  }
}

export function parseLoginBody(body: unknown): LoginBody {
  const source = ensureObject(body)
  const account = ensureString(source.account, 'account')
  if (!account) {
    throw createHttpError(400, 'INVALID_REQUEST', '请输入用户名或邮箱')
  }

  return {
    account,
    ...parsePasswordInput(source, { skipLengthCheck: true }),
  }
}

export function parseRegisterBody(body: unknown): RegisterBody {
  const source = ensureObject(body)
  const email = ensureString(source.email, 'email').toLowerCase()
  const username = ensureString(source.username, 'username').toLowerCase()
  const nickname = typeof source.nickname === 'string' ? source.nickname.trim() : ''

  ensureEmail(email, 'email')
  ensureUsername(username)

  if (nickname && (nickname.length < 2 || nickname.length > 20)) {
    throw createHttpError(400, 'INVALID_REQUEST', '用户名称长度需在 2-20 之间')
  }

  return {
    email,
    ...(nickname ? { nickname } : {}),
    verificationCode: ensureString(source.verificationCode, 'verificationCode'),
    verificationTicketId: ensureString(source.verificationTicketId, 'verificationTicketId'),
    username,
    ...parsePasswordInput(source),
  }
}

export function parseForgotPasswordBody(body: unknown): ForgotPasswordBody {
  const source = ensureObject(body)
  const account = ensureString(source.account, 'account')

  if (!account) {
    throw createHttpError(400, 'INVALID_REQUEST', '请输入用户名或邮箱')
  }

  return {
    account,
    verificationCode: ensureString(source.verificationCode, 'verificationCode'),
    verificationTicketId: ensureString(source.verificationTicketId, 'verificationTicketId'),
    ...parsePasswordInput(source),
  }
}

export function parseTwoFactorLoginBody(body: unknown): TwoFactorLoginBody {
  const source = ensureObject(body)
  return {
    code: ensureString(source.code, 'code'),
    ticketId: ensureString(source.ticketId, 'ticketId'),
  }
}

export function parseSendCodeBody(body: unknown): SendCodeBody {
  const source = ensureObject(body)
  const purpose = ensureEnum(source.purpose, sendCodePurposes, 'purpose')
  const email = typeof source.email === 'string' ? source.email.trim().toLowerCase() : undefined
  const account = typeof source.account === 'string' ? source.account.trim() : undefined

  if ((purpose === 'register' || purpose === 'change_email') && email) {
    ensureEmail(email, 'email')
  }

  return {
    ...(account ? { account } : {}),
    ...(email ? { email } : {}),
    purpose,
  }
}

export function parseAccountUpdateBody(body: unknown): AccountUpdateBody {
  const source = ensureObject(body)
  const username = ensureString(source.username, 'username').toLowerCase()
  ensureUsername(username)

  return {
    gender: ensureEnum(source.gender, genderValues, 'gender'),
    username,
  }
}

export function parseChangeEmailBody(body: unknown): ChangeEmailBody {
  const source = ensureObject(body)
  const email = ensureString(source.email, 'email').toLowerCase()
  ensureEmail(email, 'email')

  return {
    email,
    verificationCode: ensureString(source.verificationCode, 'verificationCode'),
    verificationTicketId: ensureString(source.verificationTicketId, 'verificationTicketId'),
    ...parsePasswordInput(source, {
      required: false,
    }),
  }
}

export function parseChangePasswordBody(body: unknown): ChangePasswordBody {
  const source = ensureObject(body)

  return {
    ...parsePasswordInput(source),
    ...parsePasswordInput(source, {
      hashField: 'currentPasswordAnonymousHash',
      passwordField: 'currentPassword',
      required: false,
    }),
  }
}

export function parseResetPasswordBody(body: unknown): ResetPasswordBody {
  const source = ensureObject(body)
  return {
    verificationCode: ensureString(source.verificationCode, 'verificationCode'),
    verificationTicketId: ensureString(source.verificationTicketId, 'verificationTicketId'),
    ...parsePasswordInput(source),
  }
}

export function parseDeleteAccountBody(body: unknown): DeleteAccountBody {
  const source = ensureObject(body)
  return {
    verificationCode: ensureString(source.verificationCode, 'verificationCode'),
    verificationTicketId: ensureString(source.verificationTicketId, 'verificationTicketId'),
    ...parsePasswordInput(source, {
      required: false,
    }),
  }
}

export function parseTwoFactorToggleBody(body: unknown): TwoFactorToggleBody {
  const source = ensureObject(body)
  return {
    enabled: ensureBoolean(source.enabled, 'enabled'),
    verificationCode: ensureString(source.verificationCode, 'verificationCode'),
    verificationTicketId: ensureString(source.verificationTicketId, 'verificationTicketId'),
  }
}

export function parseProfileUpdateBody(body: unknown): ProfileUpdateBody {
  const source = ensureObject(body)
  const displayName = ensureString(source.displayName, 'displayName')
  if (!displayName || displayName.length < 2 || displayName.length > 20) {
    throw createHttpError(400, 'INVALID_REQUEST', '用户名称长度需在 2-20 之间')
  }

  const avatarUrl = optionalString(source.avatarUrl)
  if (avatarUrl && avatarUrl.length > maxAvatarValueLength) {
    throw createHttpError(400, 'INVALID_REQUEST', `头像内容长度不能超过 ${maxAvatarValueLength} 字符`)
  }

  const bio = optionalString(source.bio)
  if (bio && bio.length > 300) {
    throw createHttpError(400, 'INVALID_REQUEST', '个人描述长度不能超过 300')
  }

  return {
    avatarUrl,
    bio,
    displayName,
    socialLinks: parseSocialLinks(source.socialLinks),
  }
}

export function parsePreferenceUpdateBody(body: unknown): PreferenceUpdateBody {
  const source = ensureObject(body)
  const displayLanguage = ensureString(source.displayLanguage, 'displayLanguage')
  if (!normalizeLanguageCode(displayLanguage)) {
    throw createHttpError(400, 'INVALID_REQUEST', 'displayLanguage 非法')
  }

  return {
    displayLanguage,
    openPostInNewTab: ensureBoolean(source.openPostInNewTab, 'openPostInNewTab'),
    themeMode: ensureEnum(source.themeMode, themeModeValues, 'themeMode'),
  }
}

export function parseNotificationUpdateBody(body: unknown): NotificationUpdateBody {
  const source = ensureObject(body)
  return {
    circleNotificationFrequency: ensureEnum(
      source.circleNotificationFrequency,
      notificationFrequencyValues,
      'circleNotificationFrequency',
    ),
    commentFavorite: ensureBoolean(source.commentFavorite, 'commentFavorite'),
    commentLike: ensureBoolean(source.commentLike, 'commentLike'),
    commentReply: ensureBoolean(source.commentReply, 'commentReply'),
    newFollower: ensureBoolean(source.newFollower, 'newFollower'),
    postComment: ensureBoolean(source.postComment, 'postComment'),
    postFavorite: ensureBoolean(source.postFavorite, 'postFavorite'),
    postLike: ensureBoolean(source.postLike, 'postLike'),
    systemAnnouncement: ensureBoolean(source.systemAnnouncement, 'systemAnnouncement'),
    workAnniversary: ensureBoolean(source.workAnniversary, 'workAnniversary'),
  }
}

export function parsePrivacyUpdateBody(body: unknown): PrivacyUpdateBody {
  const source = ensureObject(body)
  return {
    activityVisibility: parseActivityVisibility(source.activityVisibility),
    profileVisible: ensureBoolean(source.profileVisible, 'profileVisible'),
  }
}

export function parseBlockUserBody(body: unknown): BlockUserBody {
  const source = ensureObject(body)
  return {
    blockedUserId: ensureString(source.blockedUserId, 'blockedUserId'),
  }
}

export function parseBrowseHistoryTrackBody(body: unknown): BrowseHistoryTrackBody {
  const source = ensureObject(body)
  const targetType = ensureEnum(
    source.targetType,
    new Set<BrowseHistoryTrackBody['targetType']>(['post', 'board', 'circle', 'company']),
    'targetType',
  )
  const title = ensureString(source.title, 'title')
  const path = ensureString(source.path, 'path')
  const targetId = ensureString(source.targetId, 'targetId')

  if (!title || title.length > 255) {
    throw createHttpError(400, 'INVALID_REQUEST', 'title 长度需在 1-255 之间')
  }
  if (!path.startsWith('/')) {
    throw createHttpError(400, 'INVALID_REQUEST', 'path 必须为站内路径')
  }

  return {
    path,
    targetId,
    targetType,
    title,
    ...(source.metadata && typeof source.metadata === 'object' && !Array.isArray(source.metadata)
      ? { metadata: source.metadata as Record<string, unknown> }
      : {}),
  }
}
