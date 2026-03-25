import type {
  CircleThemeItem,
  CommunityBootstrapData,
  CommunityFeedQuery,
  CommunityFeedResponse,
  CommunityPostDetail,
  CommunitySearchResponse,
  CommunitySearchSort,
  CommunitySearchSuggestResponse,
  CommunitySearchTab,
  CommunitySearchTime,
  DiscoveryBoardDetail,
  DiscoveryBoardListItem,
  DiscoveryCircleDetail,
  DiscoveryCircleListItem,
  DiscoveryCompanyDetail,
  DiscoveryCompanyListItem,
  DiscoveryIndustryDetail,
  DiscoveryIndustryListItem,
  DiscoveryRegionDetail,
  DiscoveryRegionListItem,
  DiscoveryTagItem,
  MyCircleItem,
  PollData,
  UserHomeResponse,
  UserPreferenceSettings,
  UserSettingsPayload,
} from './community'

interface DiscoveryFilters {
  industry?: string
  level?: string
  limit?: number
  parent?: string
  region?: string
  search?: string
  sort?: 'active' | 'hot' | 'latest' | 'posts'
}

interface CommunitySearchFilters {
  cursor?: string
  limit?: number
  q?: string
  scope?: string
  scopeSlug?: string
  scopeType?: 'board' | 'channel' | 'circle' | 'company' | 'industry' | 'region'
  sort?: CommunitySearchSort
  tab?: CommunitySearchTab
  time?: CommunitySearchTime
}

export const COMMUNITY_LANGUAGE_CODES = ['zh-CN', 'zh-HK', 'zh-TW', 'ja-JP', 'en-US'] as const

export type CommunityLanguageCode = (typeof COMMUNITY_LANGUAGE_CODES)[number]

export const COMMUNITY_DEFAULT_LANGUAGE_CODE: CommunityLanguageCode = 'zh-CN'

const COMMUNITY_LANGUAGE_SET = new Set<string>(COMMUNITY_LANGUAGE_CODES)

const COMMUNITY_LANGUAGE_ALIAS_MAP = new Map<string, CommunityLanguageCode>([
  ['en', 'en-US'],
  ['en-us', 'en-US'],
  ['ja', 'ja-JP'],
  ['ja-jp', 'ja-JP'],
  ['jp', 'ja-JP'],
  ['zh', 'zh-CN'],
  ['zh-cn', 'zh-CN'],
  ['zh-hans', 'zh-CN'],
  ['zh-hk', 'zh-HK'],
  ['zh-mo', 'zh-HK'],
  ['zh-tw', 'zh-TW'],
  ['zh-hant', 'zh-TW'],
])

export function normalizeCommunityLanguageCode(input?: string | null): CommunityLanguageCode | null {
  if (!input) {
    return null
  }

  const normalized = input.trim().replaceAll('_', '-').toLowerCase()
  if (!normalized) {
    return null
  }

  const direct = COMMUNITY_LANGUAGE_ALIAS_MAP.get(normalized)
  if (direct) {
    return direct
  }

  if (normalized.startsWith('zh-')) {
    const region = normalized.slice(3)
    if (region === 'hk' || region === 'mo') {
      return 'zh-HK'
    }
    if (region === 'tw') {
      return 'zh-TW'
    }
    return 'zh-CN'
  }

  if (normalized.startsWith('ja')) {
    return 'ja-JP'
  }

  if (normalized.startsWith('en')) {
    return 'en-US'
  }

  return null
}

export function resolveCommunityLanguageCode(input?: string | null): CommunityLanguageCode {
  return normalizeCommunityLanguageCode(input) ?? COMMUNITY_DEFAULT_LANGUAGE_CODE
}

function resolveBrowserLanguageCode() {
  if (!import.meta.client) {
    return null
  }

  const candidates = [...(navigator.languages ?? []), navigator.language].filter(Boolean)
  for (const candidate of candidates) {
    const normalized = normalizeCommunityLanguageCode(candidate)
    if (normalized) {
      return normalized
    }
  }

  return null
}

export function resolveCommunityRequestLanguageCode() {
  try {
    const state = useState<string>('community-language-code')
    if (state.value && COMMUNITY_LANGUAGE_SET.has(state.value)) {
      return state.value as CommunityLanguageCode
    }
  }
  catch {
    // ignore nuxt context gaps and fallback below.
  }

  return resolveBrowserLanguageCode() ?? COMMUNITY_DEFAULT_LANGUAGE_CODE
}

function getLanguageHeaders(): Record<string, string> {
  return {
    'Accept-Language': resolveCommunityRequestLanguageCode(),
  }
}

function normalizeFeedFilters(filters: CommunityFeedQuery = {}) {
  return {
    ...filters,
    industries: filters.industries?.length ? filters.industries.join(',') : undefined,
    protection: filters.protection ? 'true' : undefined,
    regions: filters.regions?.length ? filters.regions.join(',') : undefined,
  } as Record<string, unknown>
}

export async function fetchCommunityBootstrap(baseURL: string) {
  return await $fetch<CommunityBootstrapData>('/community/api/v1/bootstrap', {
    baseURL,
    headers: getLanguageHeaders(),
    timeout: 5000,
  })
}

export async function fetchCommunityFeed(baseURL: string, filters: CommunityFeedQuery = {}) {
  const page = await fetchCommunityFeedPage(baseURL, filters)
  return page.items
}

export async function fetchCommunityFeedPage(baseURL: string, filters: CommunityFeedQuery = {}) {
  const response = await $fetch<CommunityFeedResponse>('/community/api/v1/feed', {
    baseURL,
    credentials: 'include',
    headers: getLanguageHeaders(),
    params: normalizeFeedFilters(filters),
    timeout: 5000,
  })
  return {
    items: response.items,
    nextCursor: response.nextCursor ?? null,
  }
}

async function fetchDiscoveryList<T>(
  baseURL: string,
  path: string,
  filters: DiscoveryFilters = {},
) {
  const response = await $fetch<{ items: T[] }>(path, {
    baseURL,
    headers: getLanguageHeaders(),
    params: filters as Record<string, unknown>,
    timeout: 5000,
  })
  return response.items
}

async function fetchDiscoveryDetail<T>(
  baseURL: string,
  path: string,
  filters: CommunityFeedQuery = {},
) {
  return await $fetch<T>(path, {
    baseURL,
    headers: getLanguageHeaders(),
    params: filters as Record<string, unknown>,
    timeout: 5000,
  })
}

export async function fetchDiscoveryTags(baseURL: string) {
  try {
    const response = await $fetch<{ items: DiscoveryTagItem[] }>('/community/api/v1/tags', {
      baseURL,
      headers: getLanguageHeaders(),
      timeout: 2500,
    })
    return response.items
  }
  catch {
    return []
  }
}

export function fetchDiscoveryBoards(baseURL: string, filters: DiscoveryFilters = {}) {
  return fetchDiscoveryList<DiscoveryBoardListItem>(baseURL, '/community/api/v1/discovery/boards', filters)
}

export function fetchDiscoveryIndustries(baseURL: string, filters: DiscoveryFilters = {}) {
  return fetchDiscoveryList<DiscoveryIndustryListItem>(baseURL, '/community/api/v1/discovery/industries', filters)
}

export function fetchDiscoveryRegions(baseURL: string, filters: DiscoveryFilters = {}) {
  return fetchDiscoveryList<DiscoveryRegionListItem>(baseURL, '/community/api/v1/discovery/regions', filters)
}

export function fetchDiscoveryCompanies(baseURL: string, filters: DiscoveryFilters = {}) {
  return fetchDiscoveryList<DiscoveryCompanyListItem>(baseURL, '/community/api/v1/discovery/companies', filters)
}

export function fetchDiscoveryCircles(baseURL: string, filters: DiscoveryFilters = {}) {
  return fetchDiscoveryList<DiscoveryCircleListItem>(baseURL, '/community/api/v1/discovery/circles', filters)
}

export async function fetchCommunitySearch(baseURL: string, filters: CommunitySearchFilters = {}) {
  return await $fetch<CommunitySearchResponse>('/community/api/v1/search', {
    baseURL,
    credentials: 'include',
    headers: getLanguageHeaders(),
    params: filters as Record<string, unknown>,
    timeout: 5000,
  })
}

export async function fetchCommunitySearchSuggest(baseURL: string, filters: CommunitySearchFilters = {}) {
  return await $fetch<CommunitySearchSuggestResponse>('/community/api/v1/search/suggest', {
    baseURL,
    headers: getLanguageHeaders(),
    params: filters as Record<string, unknown>,
    timeout: 3000,
  })
}

export async function fetchCommunitySearchHot(baseURL: string, limit = 10) {
  const response = await $fetch<{ items: string[] }>('/community/api/v1/search/hot', {
    baseURL,
    headers: getLanguageHeaders(),
    params: { limit },
    timeout: 3000,
  })
  return response.items
}

export function fetchDiscoveryBoardDetail(baseURL: string, slug: string, filters: CommunityFeedQuery = {}) {
  return fetchDiscoveryDetail<DiscoveryBoardDetail>(baseURL, `/community/api/v1/discovery/boards/${slug}`, filters)
}

export function fetchDiscoveryIndustryDetail(baseURL: string, slug: string, filters: CommunityFeedQuery = {}) {
  return fetchDiscoveryDetail<DiscoveryIndustryDetail>(baseURL, `/community/api/v1/discovery/industries/${slug}`, filters)
}

export function fetchDiscoveryRegionDetail(baseURL: string, slug: string, filters: CommunityFeedQuery = {}) {
  return fetchDiscoveryDetail<DiscoveryRegionDetail>(baseURL, `/community/api/v1/discovery/regions/${slug}`, filters)
}

export function fetchDiscoveryCompanyDetail(baseURL: string, slug: string, filters: CommunityFeedQuery = {}) {
  return fetchDiscoveryDetail<DiscoveryCompanyDetail>(baseURL, `/community/api/v1/discovery/companies/${slug}`, filters)
}

export function fetchDiscoveryCircleDetail(baseURL: string, slug: string, filters: CommunityFeedQuery = {}) {
  return fetchDiscoveryDetail<DiscoveryCircleDetail>(baseURL, `/community/api/v1/discovery/circles/${slug}`, filters)
}

export async function fetchCommunityPost(baseURL: string, postId: string) {
  return await $fetch<CommunityPostDetail>(`/community/api/v1/posts/${postId}`, {
    baseURL,
    credentials: 'include',
    headers: getLanguageHeaders(),
    timeout: 5000,
  })
}

export async function fetchUserHome(baseURL: string, userSlug: string, params: {
  cursor?: string | null
  limit?: number
  tab?: 'about' | 'comments' | 'favorites' | 'followers' | 'following' | 'footprint' | 'likes' | 'posts'
} = {}) {
  return $fetch<UserHomeResponse>(`/community/api/v1/users/${encodeURIComponent(userSlug)}/home`, {
    baseURL,
    credentials: 'include',
    headers: getLanguageHeaders(),
    params: {
      cursor: params.cursor ?? undefined,
      limit: params.limit ?? 20,
      tab: params.tab ?? 'posts',
    },
    timeout: 4000,
  })
}

function withMeFetch<T>(baseURL: string, path: string, options: {
  body?: unknown
  method?: 'GET' | 'PUT'
  params?: Record<string, unknown>
}) {
  return $fetch<T>(path, {
    baseURL,
    body: options.body as BodyInit | Record<string, unknown> | null | undefined,
    credentials: 'include',
    headers: getLanguageHeaders(),
    method: options.method ?? 'GET',
    params: options.params,
    timeout: 5000,
  })
}

export function fetchMyPreferences(baseURL: string) {
  return withMeFetch<UserPreferenceSettings>(baseURL, '/community/api/v1/me/preferences', {
    method: 'GET',
  })
}

export function updateMyPreferences(baseURL: string, payload: UserPreferenceSettings) {
  return withMeFetch<UserPreferenceSettings>(baseURL, '/community/api/v1/me/preferences', {
    body: payload,
    method: 'PUT',
  })
}

export function fetchMySettings(baseURL: string) {
  return withMeFetch<UserSettingsPayload>(baseURL, '/community/api/v1/me/settings', {
    method: 'GET',
  })
}

export function updateMyProfileSettings(baseURL: string, payload: UserSettingsPayload['profile']) {
  return withMeFetch<UserSettingsPayload>(baseURL, '/community/api/v1/me/settings/profile', {
    body: payload,
    method: 'PUT',
  })
}

export function updateMyPrivacySettings(baseURL: string, payload: UserSettingsPayload['privacy']) {
  return withMeFetch<UserSettingsPayload>(baseURL, '/community/api/v1/me/settings/privacy', {
    body: payload,
    method: 'PUT',
  })
}

export function updateMyNotificationSettings(baseURL: string, payload: UserSettingsPayload['notifications']) {
  return withMeFetch<UserSettingsPayload>(baseURL, '/community/api/v1/me/settings/notifications', {
    body: payload,
    method: 'PUT',
  })
}

export function updateMyEmailSettings(baseURL: string, payload: UserSettingsPayload['emails']) {
  return withMeFetch<UserSettingsPayload>(baseURL, '/community/api/v1/me/settings/emails', {
    body: payload,
    method: 'PUT',
  })
}

// ──────────────── 帖子写入 ────────────────

export interface CreatePostPayload {
  boardId: string | number
  title: string
  content: string
  excerpt?: string
  speakingMode?: 'public' | 'anonymous'
  anonymousIdentityId?: string
  metadata?: Record<string, unknown>
  tagIds?: (string | number)[]
  companyIds?: (string | number)[]
  regionIds?: (string | number)[]
  industryIds?: (string | number)[]
  roleIds?: (string | number)[]
  circleIds?: (string | number)[]
  pollOptions?: string[]
  pollAllowMultiple?: boolean
  pollDeadline?: string
}

export async function createCommunityPost(baseURL: string, payload: CreatePostPayload, anonymousToken?: string) {
  const headers: Record<string, string> = {}
  if (anonymousToken)
    headers['x-anonymous-token'] = anonymousToken
  const response = await $fetch<{ data: Record<string, unknown> }>('/community/api/v1/posts', {
    baseURL,
    body: payload,
    credentials: 'include',
    headers,
    method: 'POST',
    timeout: 6000,
  })
  return response.data
}

export async function updateCommunityPost(baseURL: string, postId: string, payload: { title?: string, content?: string, excerpt?: string, metadata?: Record<string, unknown> }) {
  const response = await $fetch<{ data: Record<string, unknown> }>(`/community/api/v1/posts/${postId}`, {
    baseURL,
    body: payload,
    credentials: 'include',
    method: 'PUT',
    timeout: 6000,
  })
  return response.data
}

export async function deleteCommunityPost(baseURL: string, postId: string, anonymousToken?: string) {
  const headers: Record<string, string> = {}
  if (anonymousToken)
    headers['x-anonymous-token'] = anonymousToken
  await $fetch(`/community/api/v1/posts/${postId}`, {
    baseURL,
    credentials: 'include',
    headers,
    method: 'DELETE',
    timeout: 6000,
  })
}

// ──────────────── 评论写入 ────────────────

export interface CreateCommentPayload {
  content: string
  parentCommentId?: string
  replyToUserId?: string | number
  speakingMode?: 'public' | 'anonymous'
  anonymousIdentityId?: string
}

export async function createCommunityComment(baseURL: string, postId: string, payload: CreateCommentPayload, anonymousToken?: string) {
  const headers: Record<string, string> = {}
  if (anonymousToken)
    headers['x-anonymous-token'] = anonymousToken
  const response = await $fetch<{ data: Record<string, unknown> }>(`/community/api/v1/posts/${postId}/comments`, {
    baseURL,
    body: payload,
    credentials: 'include',
    headers,
    method: 'POST',
    timeout: 6000,
  })
  return response.data
}

export async function deleteCommunityComment(baseURL: string, commentId: string, anonymousToken?: string) {
  const headers: Record<string, string> = {}
  if (anonymousToken)
    headers['x-anonymous-token'] = anonymousToken
  await $fetch(`/community/api/v1/comments/${commentId}`, {
    baseURL,
    credentials: 'include',
    headers,
    method: 'DELETE',
    timeout: 6000,
  })
}

// ──────────────── 互动（赞同/收藏/关注） ────────────────

export async function toggleCommunityPostLike(baseURL: string, postId: string, anonymousToken?: string) {
  const headers: Record<string, string> = {}
  if (anonymousToken)
    headers['x-anonymous-token'] = anonymousToken
  const response = await $fetch<{ data: { dislikeCount: number, likeCount: number, reacted: boolean, reactionType: string } }>(`/community/api/v1/posts/${postId}/like`, {
    baseURL,
    credentials: 'include',
    headers,
    method: 'POST',
    timeout: 3000,
  })
  return response.data
}

export async function toggleCommentLike(baseURL: string, commentId: string, anonymousToken?: string) {
  const headers: Record<string, string> = {}
  if (anonymousToken)
    headers['x-anonymous-token'] = anonymousToken
  const response = await $fetch<{ data: { dislikeCount: number, likeCount: number, reacted: boolean, reactionType: string } }>(`/community/api/v1/comments/${commentId}/like`, {
    baseURL,
    credentials: 'include',
    headers,
    method: 'POST',
    timeout: 3000,
  })
  return response.data
}

export async function toggleCommunityPostDislike(baseURL: string, postId: string, anonymousToken?: string) {
  const headers: Record<string, string> = {}
  if (anonymousToken)
    headers['x-anonymous-token'] = anonymousToken
  const response = await $fetch<{ data: { dislikeCount: number, likeCount: number, reacted: boolean, reactionType: string } }>(`/community/api/v1/posts/${postId}/dislike`, {
    baseURL,
    credentials: 'include',
    headers,
    method: 'POST',
    timeout: 3000,
  })
  return response.data
}

export async function toggleCommentDislike(baseURL: string, commentId: string, anonymousToken?: string) {
  const headers: Record<string, string> = {}
  if (anonymousToken)
    headers['x-anonymous-token'] = anonymousToken
  const response = await $fetch<{ data: { dislikeCount: number, likeCount: number, reacted: boolean, reactionType: string } }>(`/community/api/v1/comments/${commentId}/dislike`, {
    baseURL,
    credentials: 'include',
    headers,
    method: 'POST',
    timeout: 3000,
  })
  return response.data
}

export async function toggleCommunityPostFavorite(baseURL: string, postId: string, anonymousToken?: string) {
  const headers: Record<string, string> = {}
  if (anonymousToken)
    headers['x-anonymous-token'] = anonymousToken
  const response = await $fetch<{ data: { favorited: boolean } }>(`/community/api/v1/posts/${postId}/favorite`, {
    baseURL,
    credentials: 'include',
    headers,
    method: 'POST',
    timeout: 3000,
  })
  return response.data
}

export async function fetchPostInteractionStatus(baseURL: string, postId: string, anonymousToken?: string) {
  const headers: Record<string, string> = {}
  if (anonymousToken)
    headers['x-anonymous-token'] = anonymousToken
  const response = await $fetch<{ data: { disliked: boolean, liked: boolean, favorited: boolean, followed: boolean, hidden: boolean, isAuthor: boolean, ownedCommentIds: string[] } }>(`/community/api/v1/posts/${postId}/interactions`, {
    baseURL,
    credentials: 'include',
    headers,
    timeout: 3000,
  })
  return response.data
}

export async function toggleCommunityFollow(baseURL: string, targetType: string, targetId: string) {
  const response = await $fetch<{ data: { followed: boolean } }>('/community/api/v1/follow', {
    baseURL,
    body: { targetType, targetId },
    credentials: 'include',
    method: 'POST',
    timeout: 3000,
  })
  return response.data
}

// ──────────────── 通知 ────────────────

export interface CommunityNotification {
  id: string
  type: string
  title: string
  body: string | null
  isRead: boolean
  relatedPostId: string | null
  relatedCommentId: string | null
  metadata: Record<string, unknown> | null
  createdAt: string
}

export async function fetchMyNotifications(baseURL: string, page: number = 1, pageSize: number = 20, type?: string) {
  const params: Record<string, unknown> = { page, pageSize }
  if (type)
    params.type = type

  const response = await $fetch<{
    data: {
      items: CommunityNotification[]
      total: number
      page: number
      pageSize: number
      unreadCount: number
    }
  }>('/community/api/v1/me/notifications', {
    baseURL,
    credentials: 'include',
    params,
    timeout: 3000,
  })
  return response.data
}

export async function fetchUnreadNotificationCount(baseURL: string) {
  const response = await $fetch<{ data: { count: number } }>('/community/api/v1/me/notifications/unread-count', {
    baseURL,
    credentials: 'include',
    timeout: 3000,
  })
  return response.data.count
}

export async function markNotificationRead(baseURL: string, notificationId: string) {
  await $fetch(`/community/api/v1/me/notifications/${notificationId}/read`, {
    baseURL,
    credentials: 'include',
    method: 'POST',
    timeout: 3000,
  })
}

export async function markAllNotificationsRead(baseURL: string) {
  await $fetch('/community/api/v1/me/notifications/read-all', {
    baseURL,
    credentials: 'include',
    method: 'POST',
    timeout: 3000,
  })
}

// ──────────────── 文件上传 ────────────────

export interface UploadedFile {
  id: string
  originalName: string
  mimeType: string
  size: number
  url: string
}

export async function uploadFiles(baseURL: string, files: File[]) {
  const formData = new FormData()
  for (const file of files) {
    formData.append('files', file)
  }

  const response = await $fetch<{ data: { files: UploadedFile[] } }>('/oss/api/v1/upload', {
    baseURL,
    body: formData,
    credentials: 'include',
    method: 'POST',
    timeout: 30000,
  })
  return response.data.files
}

// ──────────────── 举报 ────────────────

export type ReportTargetType = 'post' | 'comment' | 'user' | 'company' | 'circle' | 'channel'

export async function submitReport(baseURL: string, payload: {
  targetType: ReportTargetType
  targetId: string
  reason: string
}) {
  const response = await $fetch<{ data: { id: string, status: string }, message: string }>('/community/api/v1/reports', {
    baseURL,
    body: payload,
    credentials: 'include',
    method: 'POST',
    timeout: 5000,
  })
  return response
}

// ──────────────── 圈子成员 ────────────────

export async function joinCommunityCircle(baseURL: string, circleSlug: string) {
  const response = await $fetch<{ data: { joined: boolean, pending?: boolean }, message: string }>(`/community/api/v1/circles/${circleSlug}/join`, {
    baseURL,
    credentials: 'include',
    method: 'POST',
    timeout: 5000,
  })
  return response
}

export async function leaveCommunityCircle(baseURL: string, circleSlug: string) {
  const response = await $fetch<{ data: { left: boolean }, message: string }>(`/community/api/v1/circles/${circleSlug}/leave`, {
    baseURL,
    credentials: 'include',
    method: 'POST',
    timeout: 5000,
  })
  return response
}

export async function dissolveCommunityCircle(baseURL: string, circleSlug: string) {
  const response = await $fetch<{ data: { dissolved: boolean }, message: string }>(`/community/api/v1/circles/${circleSlug}/dissolve`, {
    baseURL,
    credentials: 'include',
    method: 'POST',
    timeout: 5000,
  })
  return response
}

export async function fetchCircleMembership(baseURL: string, circleSlug: string) {
  const response = await $fetch<{ data: { isMember: boolean, status: string | null, role: string | null } }>(`/community/api/v1/circles/${circleSlug}/membership`, {
    baseURL,
    credentials: 'include',
    timeout: 3000,
  })
  return response.data
}

// ──────────────── 收藏列表 ────────────────

export interface FavoriteItem {
  postId: string
  createdAt: string
  postTitle: string
  postExcerpt: string | null
  postStatus: string
  postCommentCount: number
  postReactionCount: number
  postCreatedAt: string
}

export async function fetchMyFavorites(baseURL: string, page = 1, pageSize = 20) {
  const response = await $fetch<{ data: { items: FavoriteItem[], total: number, page: number, pageSize: number } }>('/community/api/v1/me/favorites', {
    baseURL,
    credentials: 'include',
    params: { page, pageSize },
    timeout: 5000,
  })
  return response.data
}

// ──────────────── 关注列表 ────────────────

export interface FollowItem {
  id: string
  userId: string
  targetType: string
  targetId: string
  createdAt: string
}

export async function fetchMyFollows(baseURL: string, targetType: string, page = 1, pageSize = 20) {
  const response = await $fetch<{ data: { items: FollowItem[], total: number, page: number, pageSize: number } }>('/community/api/v1/me/follows', {
    baseURL,
    credentials: 'include',
    params: { targetType, page, pageSize },
    timeout: 5000,
  })
  return response.data
}

// ──────────────── 批量评论互动状态 ────────────────

export async function fetchBatchCommentReactionStatus(baseURL: string, commentIds: string[], anonymousToken?: string) {
  const headers: Record<string, string> = {}
  if (anonymousToken)
    headers['x-anonymous-token'] = anonymousToken

  const BATCH_SIZE = 500
  if (commentIds.length <= BATCH_SIZE) {
    const response = await $fetch<{ data: Record<string, { liked: boolean, disliked: boolean }> }>('/community/api/v1/comments/reactions/batch', {
      baseURL,
      body: { commentIds },
      credentials: 'include',
      headers,
      method: 'POST',
      timeout: 5000,
    })
    return response.data
  }

  const chunks: string[][] = []
  for (let i = 0; i < commentIds.length; i += BATCH_SIZE) {
    chunks.push(commentIds.slice(i, i + BATCH_SIZE))
  }
  const results = await Promise.all(
    chunks.map(chunk =>
      $fetch<{ data: Record<string, { liked: boolean, disliked: boolean }> }>('/community/api/v1/comments/reactions/batch', {
        baseURL,
        body: { commentIds: chunk },
        credentials: 'include',
        headers,
        method: 'POST',
        timeout: 5000,
      }),
    ),
  )
  return Object.assign({}, ...results.map(r => r.data)) as Record<string, { liked: boolean, disliked: boolean }>
}

// ──────────────── 批量互动状态 ────────────────

export async function fetchBatchInteractionStatus(baseURL: string, postIds: string[], anonymousToken?: string) {
  const headers: Record<string, string> = {}
  if (anonymousToken)
    headers['x-anonymous-token'] = anonymousToken
  const response = await $fetch<{ data: Record<string, { disliked: boolean, liked: boolean, favorited: boolean, followed: boolean, hidden: boolean }> }>('/community/api/v1/posts/interactions/batch', {
    baseURL,
    body: { postIds },
    credentials: 'include',
    headers,
    method: 'POST',
    timeout: 5000,
  })
  return response.data
}

// ──────────────── 圈子管理 ────────────────

export async function fetchMyCircles(baseURL: string) {
  const response = await $fetch<{ data: MyCircleItem[] }>('/community/api/v1/me/circles', {
    baseURL,
    credentials: 'include',
    timeout: 5000,
  })
  return response.data
}

export async function fetchCircleThemes(baseURL: string) {
  const response = await $fetch<{ data: CircleThemeItem[] }>('/community/api/v1/circle-themes', {
    baseURL,
    headers: getLanguageHeaders(),
    timeout: 5000,
  })
  return response.data
}

export interface CreateCirclePayload {
  description?: string
  icon?: string
  name: string
  regionIds?: string[]
  themeId: string
}

export async function createCircle(baseURL: string, payload: CreateCirclePayload) {
  const response = await $fetch<{ data: { id: string, name: string, slug: string } }>('/community/api/v1/circles', {
    baseURL,
    body: payload,
    credentials: 'include',
    method: 'POST',
    timeout: 6000,
  })
  return response.data
}

// ──────────────── 投票 ────────────────

export async function fetchPostPoll(baseURL: string, postId: string) {
  const response = await $fetch<{ data: PollData | null }>(`/community/api/v1/posts/${postId}/poll`, {
    baseURL,
    credentials: 'include',
    timeout: 5000,
  })
  return response.data
}

export async function submitPollVote(baseURL: string, postId: string, optionIds: string[]) {
  const response = await $fetch<{ data: { voted: boolean, totalVotes: number } }>(`/community/api/v1/posts/${postId}/vote`, {
    baseURL,
    body: { optionIds },
    credentials: 'include',
    method: 'POST',
    timeout: 5000,
  })
  return response.data
}

// ──────────────── 标签 ────────────────

export async function createCommunityTag(baseURL: string, name: string) {
  const response = await $fetch<{ data: { id: string, name: string, slug: string, created: boolean } }>('/community/api/v1/tags', {
    baseURL,
    body: { name },
    credentials: 'include',
    method: 'POST',
    timeout: 5000,
  })
  return response.data
}

// ──────────────── 聊天未读 ────────────────

export interface ChatUnreadChannel {
  channelId: string
  circleName: string
  circleSlug: string
  circleIcon: string | null
  circleColor: string | null
  unreadCount: number
  lastMessage: { content: string | null, type: string } | null
  lastMessageAt: string | null
}

export async function fetchChatUnreadChannels(baseURL: string) {
  const response = await $fetch<{ data: ChatUnreadChannel[] }>('/chat/api/v1/me/unread-channels', {
    baseURL,
    credentials: 'include',
    timeout: 5000,
  })
  return response.data
}
