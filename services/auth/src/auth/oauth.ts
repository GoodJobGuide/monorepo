import type { AuthCenterOAuthProvider } from '@goodjob/db'
import type { AuthOAuthProviderConfig } from '../config'
import type { AuthServiceContext } from './common'
import {
  createAuditLog,
  createAuthUser,
  getAuthCenterSettingsByUserId,
  getAuthUserByEmail,
  getAuthUserById,
  getAuthUserByUsername,
  getOAuthAccountByProviderUserId,
  upsertOAuthAccount,
  verifyAuthUserEmail,
} from '@goodjob/db'
import { createHttpError } from '../http'
import { getCurrentAuthUser } from './common'
import { createOpaqueToken } from './crypto'
import { completeAuthenticatedLogin, createTwoFactorLoginTicket } from './service'

const NON_ALPHA_NUMERIC_RE = /[^a-z0-9]/g
const STARTS_WITH_LETTER_RE = /^[a-z]/

interface OAuthStatePayload {
  action: 'link' | 'login'
  provider: AuthCenterOAuthProvider
  redirectTo: string
  userId?: string
}

interface OAuthIdentity {
  avatarUrl: string | null
  email: string | null
  emailVerified: boolean
  login: string | null
  metadata: Record<string, unknown>
  name: string | null
  providerUserId: string
}

function buildOAuthStateRedisKey(state: string) {
  return `v1:auth:oauth-state:${state}`
}

function getRequestOrigin(context: AuthServiceContext) {
  const host = context.request.headers['x-forwarded-host']
    || context.request.headers.host
    || 'localhost'
  const proto = context.request.headers['x-forwarded-proto']
    || 'http'
  const resolvedHost = Array.isArray(host) ? host[0] ?? 'localhost' : host
  const resolvedProto = Array.isArray(proto) ? proto[0] ?? 'http' : proto
  return `${resolvedProto}://${resolvedHost}`
}

function getRequestRootHost(context: AuthServiceContext) {
  const host = context.request.headers['x-forwarded-host']
    || context.request.headers.host
    || 'localhost'
  const resolved = Array.isArray(host) ? host[0] ?? 'localhost' : host
  return resolved.split(':')[0] ?? 'localhost'
}

function sameRootDomain(left: string, right: string) {
  const leftParts = left.split('.')
  const rightParts = right.split('.')
  if (left === right) {
    return true
  }
  if (left === 'localhost' || right === 'localhost') {
    return left === right
  }
  if (leftParts.length < 2 || rightParts.length < 2) {
    return false
  }
  return leftParts.slice(-2).join('.') === rightParts.slice(-2).join('.')
}

function resolveSafeRedirect(context: AuthServiceContext, candidate: string | null | undefined) {
  if (!candidate) {
    return new URL('/login', context.config.authCenterBaseUrl).toString()
  }

  try {
    const url = candidate.startsWith('/')
      ? new URL(candidate, context.config.authCenterBaseUrl)
      : new URL(candidate)

    const requestRoot = getRequestRootHost(context)
    if (!sameRootDomain(url.hostname, requestRoot) && !sameRootDomain(url.hostname, new URL(context.config.authCenterBaseUrl).hostname)) {
      return new URL('/login', context.config.authCenterBaseUrl).toString()
    }

    return url.toString()
  }
  catch {
    return new URL('/login', context.config.authCenterBaseUrl).toString()
  }
}

function resolveRedirectUri(context: AuthServiceContext, provider: AuthCenterOAuthProvider) {
  return `${getRequestOrigin(context)}/auth/api/v1/auth/oauth/${provider}/callback`
}

function buildAuthorizationUrl(params: {
  config: AuthOAuthProviderConfig
  provider: AuthCenterOAuthProvider
  redirectUri: string
  state: string
}) {
  const url = new URL(params.config.authorizeUrl)
  url.searchParams.set('client_id', params.config.clientId)
  url.searchParams.set('redirect_uri', params.redirectUri)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('scope', params.config.scope.join(' '))
  url.searchParams.set('state', params.state)

  if (params.provider === 'google') {
    url.searchParams.set('prompt', 'select_account')
  }

  return url.toString()
}

async function exchangeCodeForToken(params: {
  code: string
  config: AuthOAuthProviderConfig
  provider: AuthCenterOAuthProvider
  redirectUri: string
}) {
  if (params.provider === 'google') {
    const response = await fetch(params.config.tokenUrl, {
      body: new URLSearchParams({
        client_id: params.config.clientId,
        client_secret: params.config.clientSecret,
        code: params.code,
        grant_type: 'authorization_code',
        redirect_uri: params.redirectUri,
      }),
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
      },
      method: 'POST',
    })

    if (!response.ok) {
      throw createHttpError(502, 'OAUTH_TOKEN_EXCHANGE_FAILED', 'Google OAuth 令牌交换失败')
    }

    const data = await response.json() as {
      access_token?: string
    }
    if (!data.access_token) {
      throw createHttpError(502, 'OAUTH_TOKEN_EXCHANGE_FAILED', 'Google OAuth 返回令牌为空')
    }
    return data.access_token
  }

  const response = await fetch(params.config.tokenUrl, {
    body: new URLSearchParams({
      client_id: params.config.clientId,
      client_secret: params.config.clientSecret,
      code: params.code,
      redirect_uri: params.redirectUri,
    }),
    headers: {
      'accept': 'application/json',
      'content-type': 'application/x-www-form-urlencoded',
    },
    method: 'POST',
  })

  if (!response.ok) {
    throw createHttpError(502, 'OAUTH_TOKEN_EXCHANGE_FAILED', 'GitHub OAuth 令牌交换失败')
  }

  const data = await response.json() as {
    access_token?: string
  }
  if (!data.access_token) {
    throw createHttpError(502, 'OAUTH_TOKEN_EXCHANGE_FAILED', 'GitHub OAuth 返回令牌为空')
  }
  return data.access_token
}

async function loadGoogleIdentity(config: AuthOAuthProviderConfig, accessToken: string): Promise<OAuthIdentity> {
  const response = await fetch(config.userInfoUrl, {
    headers: {
      authorization: `Bearer ${accessToken}`,
    },
  })

  if (!response.ok) {
    throw createHttpError(502, 'OAUTH_PROFILE_FETCH_FAILED', '获取 Google 账户信息失败')
  }

  const data = await response.json() as {
    email?: string
    email_verified?: boolean
    name?: string
    picture?: string
    sub?: string
  }

  if (!data.sub) {
    throw createHttpError(502, 'OAUTH_PROFILE_FETCH_FAILED', 'Google 账户标识缺失')
  }

  return {
    avatarUrl: data.picture ?? null,
    email: data.email?.trim().toLowerCase() ?? null,
    emailVerified: data.email_verified === true,
    login: data.email?.split('@')[0]?.toLowerCase() ?? null,
    metadata: data as Record<string, unknown>,
    name: data.name?.trim() ?? null,
    providerUserId: data.sub,
  }
}

async function loadGithubIdentity(config: AuthOAuthProviderConfig, accessToken: string): Promise<OAuthIdentity> {
  const response = await fetch(config.userInfoUrl, {
    headers: {
      'accept': 'application/vnd.github+json',
      'authorization': `Bearer ${accessToken}`,
      'user-agent': 'goodjob-auth-service',
    },
  })

  if (!response.ok) {
    throw createHttpError(502, 'OAUTH_PROFILE_FETCH_FAILED', '获取 GitHub 账户信息失败')
  }

  const data = await response.json() as {
    avatar_url?: string
    email?: string | null
    id?: number
    login?: string
    name?: string
  }

  if (!data.id) {
    throw createHttpError(502, 'OAUTH_PROFILE_FETCH_FAILED', 'GitHub 账户标识缺失')
  }

  let email = data.email?.trim().toLowerCase() ?? null
  let emailVerified = false

  if (!email && config.emailsUrl) {
    const emailResponse = await fetch(config.emailsUrl, {
      headers: {
        'accept': 'application/vnd.github+json',
        'authorization': `Bearer ${accessToken}`,
        'user-agent': 'goodjob-auth-service',
      },
    })

    if (emailResponse.ok) {
      const emails = await emailResponse.json() as Array<{
        email?: string
        primary?: boolean
        verified?: boolean
      }>
      const preferred = emails.find(item => item.primary && item.verified)
        || emails.find(item => item.verified)
        || emails[0]
      email = preferred?.email?.trim().toLowerCase() ?? null
      emailVerified = preferred?.verified === true
    }
  }
  else {
    emailVerified = Boolean(email)
  }

  return {
    avatarUrl: data.avatar_url ?? null,
    email,
    emailVerified,
    login: data.login?.trim().toLowerCase() ?? null,
    metadata: data as Record<string, unknown>,
    name: data.name?.trim() ?? null,
    providerUserId: String(data.id),
  }
}

async function loadOAuthIdentity(
  provider: AuthCenterOAuthProvider,
  config: AuthOAuthProviderConfig,
  accessToken: string,
) {
  if (provider === 'google') {
    return loadGoogleIdentity(config, accessToken)
  }
  return loadGithubIdentity(config, accessToken)
}

function normalizeUsernameCandidate(input: string | null | undefined) {
  const normalized = (input ?? '')
    .toLowerCase()
    .replaceAll(NON_ALPHA_NUMERIC_RE, '')

  if (!normalized) {
    return 'goodjob'
  }
  if (STARTS_WITH_LETTER_RE.test(normalized)) {
    return normalized
  }
  return `u${normalized}`
}

async function generateUniqueUsername(context: AuthServiceContext, identity: OAuthIdentity) {
  const base = normalizeUsernameCandidate(identity.login ?? identity.email?.split('@')[0] ?? identity.name)
  const clippedBase = base.slice(0, 16)

  for (let index = 0; index < 1000; index += 1) {
    const suffix = index === 0 ? '' : String(index)
    const candidate = `${clippedBase}${suffix}`.slice(0, 20)
    const padded = candidate.length < 6 ? `${candidate}guide`.slice(0, 6) : candidate
    const existing = await getAuthUserByUsername(context.db, padded)
    if (!existing || existing.deletedAt) {
      return padded
    }
  }

  return `user${Date.now().toString().slice(-8)}`
}

function redirectWithStatus(base: string, params: Record<string, string | null | undefined>) {
  const url = new URL(base)
  for (const [key, value] of Object.entries(params)) {
    if (value) {
      url.searchParams.set(key, value)
    }
  }
  return url.toString()
}

async function storeState(context: AuthServiceContext, payload: OAuthStatePayload) {
  const state = createOpaqueToken('oauth')
  await context.redis.set(
    buildOAuthStateRedisKey(state),
    JSON.stringify(payload),
    'EX',
    context.config.oauthStateTtlSeconds,
  )
  return state
}

async function readState(context: AuthServiceContext, state: string) {
  const key = buildOAuthStateRedisKey(state)
  const raw = await context.redis.get(key)
  if (!raw) {
    throw createHttpError(400, 'OAUTH_STATE_INVALID', 'OAuth 状态已失效，请重新发起授权')
  }
  await context.redis.del(key)

  try {
    return JSON.parse(raw) as OAuthStatePayload
  }
  catch {
    throw createHttpError(400, 'OAUTH_STATE_INVALID', 'OAuth 状态无效')
  }
}

function getProviderConfig(context: AuthServiceContext, provider: AuthCenterOAuthProvider) {
  const config = context.config.oauthProviders[provider]
  if (!config) {
    throw createHttpError(503, 'OAUTH_NOT_CONFIGURED', `${provider} OAuth 尚未配置`)
  }
  return config
}

export async function handleOAuthStart(
  context: AuthServiceContext,
  params: {
    action: 'link' | 'login'
    provider: AuthCenterOAuthProvider
    returnTo?: string
  },
) {
  const providerConfig = getProviderConfig(context, params.provider)
  const redirectTo = resolveSafeRedirect(context, params.returnTo)
  const current = params.action === 'link'
    ? (await getCurrentAuthUser(context, true)).user
    : null

  const state = await storeState(context, {
    action: params.action,
    provider: params.provider,
    redirectTo,
    ...(current ? { userId: current.id.toString() } : {}),
  })
  const authorizationUrl = buildAuthorizationUrl({
    config: providerConfig,
    provider: params.provider,
    redirectUri: resolveRedirectUri(context, params.provider),
    state,
  })

  return {
    authorizationUrl,
  }
}

export async function handleOAuthCallback(
  context: AuthServiceContext,
  params: {
    code: string
    provider: AuthCenterOAuthProvider
    state: string
  },
) {
  const state = await readState(context, params.state)
  if (state.provider !== params.provider) {
    throw createHttpError(400, 'OAUTH_STATE_INVALID', 'OAuth 状态与当前提供方不匹配')
  }

  const providerConfig = getProviderConfig(context, params.provider)
  const redirectUri = resolveRedirectUri(context, params.provider)
  const accessToken = await exchangeCodeForToken({
    code: params.code,
    config: providerConfig,
    provider: params.provider,
    redirectUri,
  })
  const identity = await loadOAuthIdentity(params.provider, providerConfig, accessToken)

  const existingOAuth = await getOAuthAccountByProviderUserId(context.db, {
    provider: params.provider,
    providerUserId: identity.providerUserId,
  })

  if (!identity.email && state.action === 'login' && !existingOAuth) {
    throw createHttpError(400, 'OAUTH_EMAIL_REQUIRED', 'OAuth 账户未返回可用邮箱，当前无法完成注册')
  }

  if (state.action === 'link') {
    if (!state.userId) {
      throw createHttpError(400, 'OAUTH_STATE_INVALID', '缺少绑定目标账号')
    }

    if (existingOAuth && existingOAuth.userId.toString() !== state.userId) {
      throw createHttpError(409, 'OAUTH_CONFLICT', '该 OAuth 账户已绑定到其他账号')
    }

    await upsertOAuthAccount(context.db, {
      metadata: identity.metadata,
      provider: params.provider,
      providerAvatarUrl: identity.avatarUrl,
      providerEmail: identity.email,
      providerLogin: identity.login,
      providerName: identity.name,
      providerUserId: identity.providerUserId,
      userId: state.userId,
    })

    await createAuditLog(context.db, {
      action: 'auth.settings.oauth.link',
      actorUserId: state.userId,
      changes: {
        provider: params.provider,
      },
      entityId: state.userId,
      entityType: 'user',
    })

    return redirectWithStatus(state.redirectTo, {
      oauthProvider: params.provider,
      oauthStatus: 'linked',
    })
  }

  let user = existingOAuth
    ? await getAuthUserById(context.db, existingOAuth.userId)
    : null

  if (!user && identity.email) {
    const matchedByEmail = await getAuthUserByEmail(context.db, identity.email)
    if (matchedByEmail && !matchedByEmail.deletedAt) {
      user = matchedByEmail
    }
  }

  if (!user && !identity.email) {
    throw createHttpError(400, 'OAUTH_EMAIL_REQUIRED', 'OAuth 账户未返回可用邮箱，当前无法完成注册')
  }

  if (!user) {
    const username = await generateUniqueUsername(context, identity)
    user = await createAuthUser(context.db, {
      email: identity.email!,
      nickname: identity.name?.trim() || username,
      passwordHash: null,
      username,
    })

    if (identity.emailVerified) {
      await verifyAuthUserEmail(context.db, {
        userId: user.id,
      })
      user.isVerified = true
    }
  }

  if (user.deletedAt || user.isBanned) {
    throw createHttpError(403, 'ACCOUNT_UNAVAILABLE', '当前账号不可用，无法完成 OAuth 登录')
  }

  await upsertOAuthAccount(context.db, {
    metadata: identity.metadata,
    provider: params.provider,
    providerAvatarUrl: identity.avatarUrl,
    providerEmail: identity.email,
    providerLogin: identity.login,
    providerName: identity.name,
    providerUserId: identity.providerUserId,
    userId: user.id.toString(),
  })

  const settings = await getAuthCenterSettingsByUserId(context.db, user.id.toString())
  if (settings?.account.twoFactorEnabled) {
    const challenge = await createTwoFactorLoginTicket(context, {
      user,
    })
    return redirectWithStatus(state.redirectTo, {
      oauthProvider: params.provider,
      oauthStatus: 'two-factor',
      ticketId: challenge.ticketId,
    })
  }

  await completeAuthenticatedLogin(context, {
    user,
  })

  return redirectWithStatus(state.redirectTo, {
    oauthProvider: params.provider,
    oauthStatus: 'success',
  })
}
