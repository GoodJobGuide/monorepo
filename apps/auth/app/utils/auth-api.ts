export type AuthCenterGender = 'female' | 'male' | 'unspecified'
export type AuthCenterThemeMode = 'dark' | 'light'
export type AuthCenterVisibility = 'followers' | 'private' | 'public'
export type AuthCenterCircleNotificationFrequency = 'all' | 'new_posts' | 'none'
export type AuthCenterOAuthProvider = 'github' | 'google'
export type EmailCodePurpose
  = | 'change_email'
    | 'delete_account'
    | 'disable_two_factor'
    | 'enable_two_factor'
    | 'forgot_password'
    | 'password_reset'
    | 'register'

export interface AuthSessionUser {
  avatarUrl: string | null
  email: string
  id: string
  nickname: string
  username: string
}

export interface AuthSessionPayload {
  createdAt: string
  expiresAt: string
}

export interface AuthMeResponse {
  loggedIn: boolean
  session: AuthSessionPayload | null
  user: AuthSessionUser | null
}

export interface AuthCenterSettingsPayload {
  account: {
    email: string
    emailVerified: boolean
    gender: AuthCenterGender
    linkedProviders: Record<AuthCenterOAuthProvider, boolean>
    passwordConfigured: boolean
    twoFactorEnabled: boolean
    username: string
  }
  history: {
    board: number
    circle: number
    company: number
    post: number
  }
  notifications: {
    circleNotificationFrequency: AuthCenterCircleNotificationFrequency
    commentFavorite: boolean
    commentLike: boolean
    commentReply: boolean
    newFollower: boolean
    postComment: boolean
    postFavorite: boolean
    postLike: boolean
    systemAnnouncement: boolean
    unreadCount: number
    workAnniversary: boolean
  }
  preferences: {
    displayLanguage: string
    openPostInNewTab: boolean
    themeMode: AuthCenterThemeMode
  }
  privacy: {
    activityVisibility: {
      commentFavorites: AuthCenterVisibility
      commentLikes: AuthCenterVisibility
      commentReplies: AuthCenterVisibility
      followCircles: AuthCenterVisibility
      followCompanies: AuthCenterVisibility
      followUsers: AuthCenterVisibility
      followers: AuthCenterVisibility
      following: AuthCenterVisibility
      postComments: AuthCenterVisibility
      postFavorites: AuthCenterVisibility
      postLikes: AuthCenterVisibility
    }
    blockedCount: number
    profileVisible: boolean
  }
  profile: {
    avatarUrl: string | null
    bio: string | null
    displayName: string
    socialLinks: {
      reddit: string | null
      twitter: string | null
      xiaohongshu: string | null
      youtube: string | null
    }
  }
}

export interface AuthNotificationItem {
  body: string | null
  createdAt: string
  id: string
  isRead: boolean
  metadata: Record<string, unknown> | null
  title: string
  type: string
}

export interface BlockedUserItem {
  avatarUrl: string | null
  blockedAt: string
  id: string
  nickname: string
  username: string
}

export interface BrowseHistoryItem {
  createdAt: string
  id: string
  lastViewedAt: string
  metadata: Record<string, unknown> | null
  path: string
  targetId: string
  targetType: 'board' | 'circle' | 'company' | 'post'
  title: string
}

export interface OAuthAccountItem {
  linkedAt: string
  provider: AuthCenterOAuthProvider
  providerAvatarUrl: string | null
  providerEmail: string | null
  providerLogin: string | null
  providerName: string | null
}

export interface AuthCenterDetailPayload {
  blockedUsers: BlockedUserItem[]
  histories: BrowseHistoryItem[]
  linkedOAuthAccounts: OAuthAccountItem[]
  notifications: AuthNotificationItem[]
  settings: AuthCenterSettingsPayload
}

export interface AuthBootstrapPayload {
  oauthProviders: Record<AuthCenterOAuthProvider, boolean>
  passwordPolicy: {
    maxLength: number
    minLength: number
  }
}

export interface SendCodeResponse {
  emailMasked: string
  expiresAt: string
  purpose: EmailCodePurpose
  ticketId: string
}

export interface AuthLoginSuccessResponse {
  anonymousToken: {
    anonymousId: string
    expiresAt: string
    identityId: string
    token: string
  } | null
  requiresTwoFactor: false
  session: AuthSessionPayload
  user: AuthSessionUser
}

export interface AuthTwoFactorRequiredResponse {
  emailMasked: string
  expiresAt: string
  requiresTwoFactor: true
  ticketId: string
}

export type AuthLoginResponse = AuthLoginSuccessResponse | AuthTwoFactorRequiredResponse

interface WithBaseUrl {
  baseURL: string
}

function getLanguageHeader(): Record<string, string> {
  try {
    const state = useState<string>('gj-locale')
    if (state.value)
      return { 'Accept-Language': state.value }
  }
  catch { /* SSR or state not ready */ }
  return { 'Accept-Language': 'zh-CN' }
}

function withAuthFetch<T>(
  path: string,
  options: WithBaseUrl & {
    body?: Record<string, unknown>
    method?: 'DELETE' | 'GET' | 'POST' | 'PUT'
  },
) {
  return $fetch<T>(path, {
    baseURL: options.baseURL,
    body: options.body,
    credentials: 'include',
    headers: getLanguageHeader(),
    method: options.method ?? 'GET',
    timeout: 10000,
  })
}

export function fetchAuthBootstrap(baseURL: string) {
  return withAuthFetch<AuthBootstrapPayload>('/auth/api/v1/auth/bootstrap', {
    baseURL,
  })
}

export function fetchAuthMe(baseURL: string) {
  return withAuthFetch<AuthMeResponse>('/auth/api/v1/auth/me', {
    baseURL,
  })
}

export function fetchAuthSettings(baseURL: string) {
  return withAuthFetch<AuthCenterDetailPayload>('/auth/api/v1/auth/settings', {
    baseURL,
  })
}

export function sendEmailCode(baseURL: string, payload: {
  account?: string
  email?: string
  purpose: EmailCodePurpose
}) {
  return withAuthFetch<SendCodeResponse>('/auth/api/v1/auth/send-code', {
    baseURL,
    body: payload,
    method: 'POST',
  })
}

export function loginAuth(baseURL: string, payload: {
  account: string
  passwordAnonymousHash: string
}) {
  return withAuthFetch<AuthLoginResponse>('/auth/api/v1/auth/login', {
    baseURL,
    body: payload,
    method: 'POST',
  })
}

export function loginWithTwoFactor(baseURL: string, payload: {
  code: string
  ticketId: string
}) {
  return withAuthFetch<AuthLoginSuccessResponse>('/auth/api/v1/auth/login/2fa', {
    baseURL,
    body: payload,
    method: 'POST',
  })
}

export function registerAuth(baseURL: string, payload: {
  email: string
  nickname?: string
  passwordAnonymousHash: string
  username: string
  verificationCode: string
  verificationTicketId: string
}) {
  return withAuthFetch<AuthLoginResponse>('/auth/api/v1/auth/register', {
    baseURL,
    body: payload,
    method: 'POST',
  })
}

export function resetForgottenPassword(baseURL: string, payload: {
  account: string
  passwordAnonymousHash: string
  verificationCode: string
  verificationTicketId: string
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

export function refreshAuth(baseURL: string) {
  return withAuthFetch<{
    session: AuthSessionPayload
    user: AuthSessionUser
  }>('/auth/api/v1/auth/refresh', {
    baseURL,
    method: 'POST',
  })
}

export function logoutAuth(baseURL: string) {
  return withAuthFetch<{
    success: boolean
  }>('/auth/api/v1/auth/logout', {
    baseURL,
    method: 'POST',
  })
}

export function buildOAuthStartUrl(baseURL: string, payload: {
  action?: 'link' | 'login'
  provider: AuthCenterOAuthProvider
  returnTo: string
}) {
  const url = new URL(`/auth/api/v1/auth/oauth/${payload.provider}/start`, baseURL)
  url.searchParams.set('returnTo', payload.returnTo)
  if (payload.action) {
    url.searchParams.set('action', payload.action)
  }
  return url.toString()
}

export function updateAccountSettings(baseURL: string, payload: {
  gender: AuthCenterGender
  username: string
}) {
  return withAuthFetch<AuthCenterDetailPayload>('/auth/api/v1/auth/settings/account', {
    baseURL,
    body: payload,
    method: 'PUT',
  })
}

export function updateEmailAddress(baseURL: string, payload: {
  email: string
  passwordAnonymousHash?: string
  verificationCode: string
  verificationTicketId: string
}) {
  return withAuthFetch<AuthCenterDetailPayload>('/auth/api/v1/auth/settings/account/email', {
    baseURL,
    body: payload,
    method: 'PUT',
  })
}

export function updatePassword(baseURL: string, payload: {
  currentPasswordAnonymousHash?: string
  passwordAnonymousHash: string
}) {
  return withAuthFetch<AuthCenterDetailPayload>('/auth/api/v1/auth/settings/account/password', {
    baseURL,
    body: payload,
    method: 'PUT',
  })
}

export function resetPasswordFromSettings(baseURL: string, payload: {
  passwordAnonymousHash: string
  verificationCode: string
  verificationTicketId: string
}) {
  return withAuthFetch<AuthCenterDetailPayload>('/auth/api/v1/auth/settings/account/password/reset', {
    baseURL,
    body: payload,
    method: 'PUT',
  })
}

export function toggleTwoFactor(baseURL: string, payload: {
  enabled: boolean
  verificationCode: string
  verificationTicketId: string
}) {
  return withAuthFetch<AuthCenterDetailPayload>('/auth/api/v1/auth/settings/account/two-factor', {
    baseURL,
    body: payload,
    method: 'PUT',
  })
}

export function unlinkOAuthProvider(baseURL: string, provider: AuthCenterOAuthProvider) {
  return withAuthFetch<AuthCenterDetailPayload>(`/auth/api/v1/auth/settings/account/oauth/${provider}`, {
    baseURL,
    method: 'DELETE',
  })
}

export function deleteAccount(baseURL: string, payload: {
  passwordAnonymousHash?: string
  verificationCode: string
  verificationTicketId: string
}) {
  return withAuthFetch<{
    success: boolean
  }>('/auth/api/v1/auth/settings/account', {
    baseURL,
    body: payload,
    method: 'DELETE',
  })
}

export function updateProfile(baseURL: string, payload: AuthCenterDetailPayload['settings']['profile']) {
  return withAuthFetch<AuthCenterDetailPayload>('/auth/api/v1/auth/settings/profile', {
    baseURL,
    body: payload,
    method: 'PUT',
  })
}

export function updatePrivacy(baseURL: string, payload: Omit<AuthCenterDetailPayload['settings']['privacy'], 'blockedCount'>) {
  return withAuthFetch<AuthCenterDetailPayload>('/auth/api/v1/auth/settings/privacy', {
    baseURL,
    body: payload,
    method: 'PUT',
  })
}

export function updatePreferences(baseURL: string, payload: AuthCenterDetailPayload['settings']['preferences']) {
  return withAuthFetch<AuthCenterDetailPayload>('/auth/api/v1/auth/settings/preferences', {
    baseURL,
    body: payload,
    method: 'PUT',
  })
}

export function updateNotificationSettings(
  baseURL: string,
  payload: Omit<AuthCenterDetailPayload['settings']['notifications'], 'unreadCount'>,
) {
  return withAuthFetch<AuthCenterDetailPayload>('/auth/api/v1/auth/settings/notifications', {
    baseURL,
    body: payload,
    method: 'PUT',
  })
}

export function searchUsers(baseURL: string, keyword: string) {
  return withAuthFetch<{
    items: Array<{
      avatarUrl: string | null
      id: string
      isBlocked: boolean
      nickname: string
      username: string
    }>
  }>(`/auth/api/v1/auth/settings/users/search?q=${encodeURIComponent(keyword)}`, {
    baseURL,
  })
}

export function blockUser(baseURL: string, blockedUserId: string) {
  return withAuthFetch<AuthCenterDetailPayload>('/auth/api/v1/auth/settings/privacy/blocks', {
    baseURL,
    body: {
      blockedUserId,
    },
    method: 'POST',
  })
}

export function unblockUser(baseURL: string, blockedUserId: string) {
  return withAuthFetch<AuthCenterDetailPayload>(`/auth/api/v1/auth/settings/privacy/blocks/${blockedUserId}`, {
    baseURL,
    method: 'DELETE',
  })
}

export function trackHistory(baseURL: string, payload: {
  metadata?: Record<string, unknown>
  path: string
  targetId: string
  targetType: 'board' | 'circle' | 'company' | 'post'
  title: string
}) {
  return withAuthFetch<AuthCenterDetailPayload>('/auth/api/v1/auth/history', {
    baseURL,
    body: payload,
    method: 'POST',
  })
}

export function clearHistory(baseURL: string, targetType?: 'board' | 'circle' | 'company' | 'post') {
  const path = targetType
    ? `/auth/api/v1/auth/history?targetType=${encodeURIComponent(targetType)}`
    : '/auth/api/v1/auth/history'
  return withAuthFetch<AuthCenterDetailPayload>(path, {
    baseURL,
    method: 'DELETE',
  })
}

export function markAllNotificationsRead(baseURL: string) {
  return withAuthFetch<AuthCenterDetailPayload>('/auth/api/v1/auth/notifications/read-all', {
    baseURL,
    method: 'POST',
  })
}

// ── Onboarding discovery ──

export interface OnboardingTaxonomyItem {
  id: string
  name: string
  parentId: string | null
  slug: string
}

export interface OnboardingCircleItem {
  icon: string | null
  id: string
  memberCount: number
  name: string
  slug: string
  summary: string | null
}

export function fetchOnboardingIndustries(baseURL: string) {
  return $fetch<{ items: OnboardingTaxonomyItem[] }>('/community/api/v1/discovery/industries', {
    baseURL,
    headers: getLanguageHeader(),
    params: { limit: 50, parent: 'root' },
    timeout: 5000,
  }).then(r => r.items)
}

export function fetchOnboardingRegions(baseURL: string) {
  return $fetch<{ items: OnboardingTaxonomyItem[] }>('/community/api/v1/discovery/regions', {
    baseURL,
    headers: getLanguageHeader(),
    params: { limit: 50 },
    timeout: 5000,
  }).then(r => r.items)
}

export function fetchOnboardingCircles(baseURL: string, filters: { industry?: string, region?: string } = {}) {
  return $fetch<{ items: OnboardingCircleItem[] }>('/community/api/v1/discovery/circles', {
    baseURL,
    headers: getLanguageHeader(),
    params: { ...filters, limit: 6, sort: 'hot' },
    timeout: 5000,
  }).then(r => r.items)
}

export function joinOnboardingCircle(baseURL: string, circleSlug: string) {
  return $fetch<{ data: { joined: boolean, pending?: boolean }, message: string }>(`/community/api/v1/circles/${circleSlug}/join`, {
    baseURL,
    credentials: 'include',
    headers: getLanguageHeader(),
    method: 'POST',
    timeout: 5000,
  })
}

export function saveOnboardingPreferences(baseURL: string, payload: {
  industrySlugs: string[]
  regionSlugs: string[]
}) {
  return $fetch('/community/api/v1/me/preferences', {
    baseURL,
    body: {
      ...payload,
      preferredLanguageCode: 'zh-CN',
      protectionModeEnabled: false,
    },
    credentials: 'include',
    headers: getLanguageHeader(),
    method: 'PUT',
    timeout: 5000,
  })
}
