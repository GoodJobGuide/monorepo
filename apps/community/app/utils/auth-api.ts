export interface CommunityAuthUser {
  avatarUrl: string | null
  email: string
  id: string
  nickname: string
  username: string
}

export interface CommunityAuthSession {
  createdAt: string
  expiresAt: string
}

export interface AnonymousTokenPayload {
  anonymousId: string
  expiresAt: string
  identityId: string
  token: string
}

export interface AuthSuccessResponse {
  anonymousToken: AnonymousTokenPayload | null
  session: CommunityAuthSession
  user: CommunityAuthUser
}

export interface AuthMeResponse {
  loggedIn: boolean
  session: CommunityAuthSession | null
  user: CommunityAuthUser | null
}

interface AuthRequestOptions {
  baseURL: string
}

function withAuthFetch<T>(url: string, options: AuthRequestOptions & {
  body?: Record<string, unknown>
  method?: 'GET' | 'POST'
}) {
  return $fetch<T>(url, {
    baseURL: options.baseURL,
    body: options.body,
    credentials: 'include',
    method: options.method ?? 'GET',
    timeout: 6000,
  })
}

export async function fetchAuthMe(baseURL: string) {
  return withAuthFetch<AuthMeResponse>('/auth/api/v1/auth/me', {
    baseURL,
  })
}

export async function loginByAnonymousHash(baseURL: string, payload: {
  account: string
  passwordAnonymousHash: string
}) {
  return withAuthFetch<AuthSuccessResponse>('/auth/api/v1/auth/login', {
    baseURL,
    body: payload,
    method: 'POST',
  })
}

export async function registerByAnonymousHash(baseURL: string, payload: {
  email: string
  nickname: string
  passwordAnonymousHash: string
  username: string
}) {
  return withAuthFetch<AuthSuccessResponse>('/auth/api/v1/auth/register', {
    baseURL,
    body: payload,
    method: 'POST',
  })
}

export async function forgotPasswordByAnonymousHash(baseURL: string, payload: {
  account: string
  email: string
  passwordAnonymousHash: string
}) {
  return withAuthFetch<{
    message: string
    success: boolean
  }>('/auth/api/v1/auth/forgot-password', {
    baseURL,
    body: payload,
    method: 'POST',
  })
}

export async function logoutAuth(baseURL: string) {
  return withAuthFetch<{
    success: boolean
  }>('/auth/api/v1/auth/logout', {
    baseURL,
    method: 'POST',
  })
}
