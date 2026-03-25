import type { DatabaseClient } from '../client'
import type { CommunityFeedItem } from './community'
import { and, asc, count, desc, eq, inArray, sql } from 'drizzle-orm'

import {
  v1Boards,
  v1Industries,
  v1PostComments,
  v1PostFavorites,
  v1PostPageVisits,
  v1PostReactions,
  v1Posts,
  v1Regions,
  v1UserFollows,
  v1UserPreferenceIndustries,
  v1UserPreferenceRegions,
  v1UserPreferences,
  v1Users,
} from '../schema'
import { listPublishedPosts } from './community'
import { resolveLanguageCode } from './language'

export interface UserHomePrivacySettings {
  allowFollow: boolean
  allowSearchEngineIndex: boolean
  profileVisible: boolean
  showPublicComments: boolean
  showPublicPosts: boolean
}

export interface UserHomeNotificationSettings {
  circleUpdates: boolean
  commentLiked: boolean
  commentMe: boolean
  mentionMe: boolean
  postLiked: boolean
  replyMe: boolean
  systemNotifications: boolean
}

export interface UserHomeEmailSettings {
  interactionEmails: boolean
  systemEmails: boolean
  unsubscribeAll: boolean
  weeklyDigest: boolean
}

interface UserCommunitySettings {
  emails: UserHomeEmailSettings
  notifications: UserHomeNotificationSettings
  privacy: UserHomePrivacySettings
}

export interface UserHomeCommentItem {
  author: {
    avatarUrl: string | null
    displayName: string
    isAnonymous: false
    username: string
  }
  content: string
  createdAt: string
  id: string
  post: {
    boardName: string
    boardSlug: string
    id: string
    title: string
  }
  speakingMode: 'public'
}

export type ActivityVisibility = 'followers' | 'private' | 'public'

export interface ActivityVisibilitySettings {
  commentFavorites: ActivityVisibility
  commentLikes: ActivityVisibility
  commentReplies: ActivityVisibility
  followCircles: ActivityVisibility
  followCompanies: ActivityVisibility
  followUsers: ActivityVisibility
  followers: ActivityVisibility
  following: ActivityVisibility
  postComments: ActivityVisibility
  postFavorites: ActivityVisibility
  postLikes: ActivityVisibility
}

const DEFAULT_ACTIVITY_VISIBILITY: ActivityVisibilitySettings = {
  commentFavorites: 'private',
  commentLikes: 'followers',
  commentReplies: 'public',
  followCircles: 'public',
  followCompanies: 'public',
  followUsers: 'followers',
  followers: 'public',
  following: 'followers',
  postComments: 'public',
  postFavorites: 'private',
  postLikes: 'followers',
}

function pickVisibility(value: unknown, fallback: ActivityVisibility): ActivityVisibility {
  return value === 'public' || value === 'followers' || value === 'private' ? value : fallback
}

function parseActivityVisibility(rawMetadata: string | null): ActivityVisibilitySettings {
  const metadata = parseSafeMetadata(rawMetadata)
  const authCenter = (metadata.authCenter ?? {}) as Record<string, unknown>
  const privacy = (authCenter.privacy ?? {}) as Record<string, unknown>
  const av = (privacy.activityVisibility ?? {}) as Record<string, unknown>

  return {
    commentFavorites: pickVisibility(av.commentFavorites, DEFAULT_ACTIVITY_VISIBILITY.commentFavorites),
    commentLikes: pickVisibility(av.commentLikes, DEFAULT_ACTIVITY_VISIBILITY.commentLikes),
    commentReplies: pickVisibility(av.commentReplies, DEFAULT_ACTIVITY_VISIBILITY.commentReplies),
    followCircles: pickVisibility(av.followCircles, DEFAULT_ACTIVITY_VISIBILITY.followCircles),
    followCompanies: pickVisibility(av.followCompanies, DEFAULT_ACTIVITY_VISIBILITY.followCompanies),
    followUsers: pickVisibility(av.followUsers, DEFAULT_ACTIVITY_VISIBILITY.followUsers),
    followers: pickVisibility(av.followers, DEFAULT_ACTIVITY_VISIBILITY.followers),
    following: pickVisibility(av.following, DEFAULT_ACTIVITY_VISIBILITY.following),
    postComments: pickVisibility(av.postComments, DEFAULT_ACTIVITY_VISIBILITY.postComments),
    postFavorites: pickVisibility(av.postFavorites, DEFAULT_ACTIVITY_VISIBILITY.postFavorites),
    postLikes: pickVisibility(av.postLikes, DEFAULT_ACTIVITY_VISIBILITY.postLikes),
  }
}

export interface UserHomeFollowUserItem {
  avatarUrl: string | null
  displayName: string
  followedAt: string
  id: string
  username: string
}

export interface UserHomeSocialLinks {
  reddit: string | null
  twitter: string | null
  xiaohongshu: string | null
  youtube: string | null
}

function parseSocialLinks(rawMetadata: string | null): UserHomeSocialLinks {
  const metadata = parseSafeMetadata(rawMetadata)
  const authCenter = (metadata.authCenter ?? {}) as Record<string, unknown>
  const profile = (authCenter.profile ?? {}) as Record<string, unknown>
  const sl = (profile.socialLinks ?? {}) as Record<string, unknown>
  return {
    reddit: typeof sl.reddit === 'string' && sl.reddit.trim() ? sl.reddit.trim() : null,
    twitter: typeof sl.twitter === 'string' && sl.twitter.trim() ? sl.twitter.trim() : null,
    xiaohongshu: typeof sl.xiaohongshu === 'string' && sl.xiaohongshu.trim() ? sl.xiaohongshu.trim() : null,
    youtube: typeof sl.youtube === 'string' && sl.youtube.trim() ? sl.youtube.trim() : null,
  }
}

function parseUsernameChangeInfo(rawMetadata: string | null): { count: number, lastChangeAt: string | null } {
  const metadata = parseSafeMetadata(rawMetadata)
  const authCenter = (metadata.authCenter ?? {}) as Record<string, unknown>
  const account = (authCenter.account ?? {}) as Record<string, unknown>
  const legacy = (metadata.legacy ?? {}) as Record<string, unknown>

  const count = typeof account.usernameChangeCount === 'number'
    ? account.usernameChangeCount
    : (typeof legacy.username_change_count === 'number' ? legacy.username_change_count : 0)
  const lastChangeAt = typeof account.lastUsernameChangeAt === 'string'
    ? account.lastUsernameChangeAt
    : null

  return { count, lastChangeAt }
}

export interface PublicUserHomeProfile {
  activityVisibility: ActivityVisibilitySettings
  avatarUrl: string | null
  bio: string | null
  createdAt: string
  displayName: string
  id: string
  privacy: UserHomePrivacySettings
  socialLinks: UserHomeSocialLinks
  stats: {
    favorites: number
    followers: number
    following: number
    likes: number
    publicComments: number
    publicPosts: number
  }
  username: string
  usernameChangeCount: number
  usernameLastChangeAt: string | null
}

export interface UserPreferenceSettings {
  industrySlugs: string[]
  limits: {
    industries: number
    regions: number
  }
  preferredLanguageCode: string
  protectionModeEnabled: boolean
  regionSlugs: string[]
}

export interface UserSettingsPayload {
  account: {
    authCenterPath: string
    email: string
    username: string
  }
  emails: UserHomeEmailSettings
  notifications: UserHomeNotificationSettings
  preferences: UserPreferenceSettings
  privacy: UserHomePrivacySettings
  profile: {
    avatarUrl: string | null
    bio: string | null
    displayName: string
  }
}

const DEFAULT_REGION_LIMIT = 10
const DEFAULT_INDUSTRY_LIMIT = 20

const DEFAULT_PRIVACY_SETTINGS: UserHomePrivacySettings = {
  allowFollow: true,
  allowSearchEngineIndex: true,
  profileVisible: true,
  showPublicComments: true,
  showPublicPosts: true,
}

const DEFAULT_NOTIFICATION_SETTINGS: UserHomeNotificationSettings = {
  circleUpdates: true,
  commentLiked: true,
  commentMe: true,
  mentionMe: true,
  postLiked: true,
  replyMe: true,
  systemNotifications: true,
}

const DEFAULT_EMAIL_SETTINGS: UserHomeEmailSettings = {
  interactionEmails: true,
  systemEmails: true,
  unsubscribeAll: false,
  weeklyDigest: false,
}

function parseSafeMetadata(raw: string | null) {
  if (!raw) {
    return {} as Record<string, unknown>
  }
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {}
    }
    return parsed as Record<string, unknown>
  }
  catch {
    return {}
  }
}

function toBooleanOrDefault(value: unknown, fallback: boolean) {
  return typeof value === 'boolean' ? value : fallback
}

function normalizeUserCommunitySettings(rawMetadata: string | null): UserCommunitySettings {
  const metadata = parseSafeMetadata(rawMetadata)
  const settings = (metadata.settings ?? {}) as Record<string, unknown>
  const privacy = (settings.privacy ?? {}) as Record<string, unknown>
  const notifications = (settings.notifications ?? {}) as Record<string, unknown>
  const emails = (settings.emails ?? {}) as Record<string, unknown>

  return {
    emails: {
      interactionEmails: toBooleanOrDefault(emails.interactionEmails, DEFAULT_EMAIL_SETTINGS.interactionEmails),
      systemEmails: toBooleanOrDefault(emails.systemEmails, DEFAULT_EMAIL_SETTINGS.systemEmails),
      unsubscribeAll: toBooleanOrDefault(emails.unsubscribeAll, DEFAULT_EMAIL_SETTINGS.unsubscribeAll),
      weeklyDigest: toBooleanOrDefault(emails.weeklyDigest, DEFAULT_EMAIL_SETTINGS.weeklyDigest),
    },
    notifications: {
      circleUpdates: toBooleanOrDefault(notifications.circleUpdates, DEFAULT_NOTIFICATION_SETTINGS.circleUpdates),
      commentLiked: toBooleanOrDefault(notifications.commentLiked, DEFAULT_NOTIFICATION_SETTINGS.commentLiked),
      commentMe: toBooleanOrDefault(notifications.commentMe, DEFAULT_NOTIFICATION_SETTINGS.commentMe),
      mentionMe: toBooleanOrDefault(notifications.mentionMe, DEFAULT_NOTIFICATION_SETTINGS.mentionMe),
      postLiked: toBooleanOrDefault(notifications.postLiked, DEFAULT_NOTIFICATION_SETTINGS.postLiked),
      replyMe: toBooleanOrDefault(notifications.replyMe, DEFAULT_NOTIFICATION_SETTINGS.replyMe),
      systemNotifications: toBooleanOrDefault(notifications.systemNotifications, DEFAULT_NOTIFICATION_SETTINGS.systemNotifications),
    },
    privacy: {
      allowFollow: toBooleanOrDefault(privacy.allowFollow, DEFAULT_PRIVACY_SETTINGS.allowFollow),
      allowSearchEngineIndex: toBooleanOrDefault(privacy.allowSearchEngineIndex, DEFAULT_PRIVACY_SETTINGS.allowSearchEngineIndex),
      profileVisible: toBooleanOrDefault(privacy.profileVisible, DEFAULT_PRIVACY_SETTINGS.profileVisible),
      showPublicComments: toBooleanOrDefault(privacy.showPublicComments, DEFAULT_PRIVACY_SETTINGS.showPublicComments),
      showPublicPosts: toBooleanOrDefault(privacy.showPublicPosts, DEFAULT_PRIVACY_SETTINGS.showPublicPosts),
    },
  }
}

function buildMetadataWithSettings(rawMetadata: string | null, settings: UserCommunitySettings) {
  const metadata = parseSafeMetadata(rawMetadata)
  return {
    ...metadata,
    settings: {
      emails: settings.emails,
      notifications: settings.notifications,
      privacy: settings.privacy,
    },
  }
}

async function getUserPreferenceTaxonomies(db: DatabaseClient, userId: bigint) {
  const [regions, industries, preference] = await Promise.all([
    db.select({
      slug: v1Regions.slug,
    })
      .from(v1UserPreferenceRegions)
      .innerJoin(v1Regions, eq(v1Regions.id, v1UserPreferenceRegions.regionId))
      .where(eq(v1UserPreferenceRegions.userId, userId))
      .orderBy(asc(v1Regions.sortOrder), asc(v1Regions.id)),
    db.select({
      slug: v1Industries.slug,
    })
      .from(v1UserPreferenceIndustries)
      .innerJoin(v1Industries, eq(v1Industries.id, v1UserPreferenceIndustries.industryId))
      .where(eq(v1UserPreferenceIndustries.userId, userId))
      .orderBy(asc(v1Industries.sortOrder), asc(v1Industries.id)),
    db.select({
      preferredLanguageCode: v1UserPreferences.preferredLanguageCode,
      protectionModeEnabled: v1UserPreferences.protectionModeEnabled,
    }).from(v1UserPreferences).where(eq(v1UserPreferences.userId, userId)).limit(1),
  ])

  return {
    industrySlugs: industries.map(item => item.slug),
    preferredLanguageCode: resolveLanguageCode(preference[0]?.preferredLanguageCode),
    protectionModeEnabled: preference[0]?.protectionModeEnabled ?? false,
    regionSlugs: regions.map(item => item.slug),
  }
}

export async function getUserPreferredLanguageCodeByUserId(db: DatabaseClient, userId: string) {
  const rows = await db.select({
    preferredLanguageCode: v1UserPreferences.preferredLanguageCode,
  }).from(v1UserPreferences).where(eq(v1UserPreferences.userId, BigInt(userId))).limit(1)

  if (!rows[0]?.preferredLanguageCode) {
    return null
  }

  return resolveLanguageCode(rows[0].preferredLanguageCode)
}

export async function getPublicUserHomeProfileByUsername(
  db: DatabaseClient,
  username: string,
): Promise<PublicUserHomeProfile | null> {
  const normalized = username.trim().toLowerCase()
  if (!normalized) {
    return null
  }

  const users = await db.select({
    avatarUrl: v1Users.avatarUrl,
    bio: v1Users.bio,
    createdAt: v1Users.createdAt,
    id: v1Users.id,
    metadata: v1Users.metadata,
    nickname: v1Users.nickname,
    username: v1Users.username,
  })
    .from(v1Users)
    .where(sql`lower(${v1Users.username}) = ${normalized}`)
    .limit(1)

  const user = users[0]
  if (!user) {
    return null
  }

  const settings = normalizeUserCommunitySettings(user.metadata)
  const activityVisibility = parseActivityVisibility(user.metadata)

  const [postCountRows, commentCountRows, followerCountRows, followingCountRows, likesCountRows, favoritesCountRows] = await Promise.all([
    db.select({ total: count() })
      .from(v1Posts)
      .where(and(
        eq(v1Posts.authorUserId, user.id),
        eq(v1Posts.status, 'published'),
        eq(v1Posts.speakingMode, 'public'),
      )),
    db.select({ total: count() })
      .from(v1PostComments)
      .where(and(
        eq(v1PostComments.authorUserId, user.id),
        eq(v1PostComments.status, 'published'),
        eq(v1PostComments.speakingMode, 'public'),
      )),
    db.select({ total: count() })
      .from(v1UserFollows)
      .where(and(
        eq(v1UserFollows.targetType, 'user'),
        eq(v1UserFollows.targetId, user.id.toString()),
      )),
    db.select({ total: count() })
      .from(v1UserFollows)
      .where(and(
        eq(v1UserFollows.userId, user.id),
        eq(v1UserFollows.targetType, 'user'),
      )),
    db.select({ total: count() })
      .from(v1PostReactions)
      .where(and(
        eq(v1PostReactions.userId, user.id),
        eq(v1PostReactions.reactionType, 'like'),
      )),
    db.select({ total: count() })
      .from(v1PostFavorites)
      .where(eq(v1PostFavorites.userId, user.id)),
  ])

  return {
    activityVisibility,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    createdAt: user.createdAt.toISOString(),
    displayName: user.nickname,
    id: user.id.toString(),
    privacy: settings.privacy,
    stats: {
      favorites: favoritesCountRows[0]?.total ?? 0,
      followers: followerCountRows[0]?.total ?? 0,
      following: followingCountRows[0]?.total ?? 0,
      likes: likesCountRows[0]?.total ?? 0,
      publicComments: commentCountRows[0]?.total ?? 0,
      publicPosts: postCountRows[0]?.total ?? 0,
    },
    socialLinks: parseSocialLinks(user.metadata),
    username: user.username,
    usernameChangeCount: parseUsernameChangeInfo(user.metadata).count,
    usernameLastChangeAt: parseUsernameChangeInfo(user.metadata).lastChangeAt,
  }
}

export async function listUserPublicPostsByUserId(db: DatabaseClient, params: {
  cursor?: string | null
  languageCode?: string
  limit?: number
  userId: string
}) {
  const userId = BigInt(params.userId)
  const limit = Math.min(Math.max(params.limit ?? 20, 1), 40)
  const offset = Math.max(Number(params.cursor ?? '0') || 0, 0)
  const rows = await listPublishedPosts(db, {
    authorUserId: userId,
    languageCode: params.languageCode,
    limit: limit + 1,
    offset,
    orderBy: 'latest',
    speakingMode: 'public',
  })

  const hasNext = rows.length > limit
  return {
    items: hasNext ? rows.slice(0, limit) : rows,
    nextCursor: hasNext ? String(offset + limit) : null,
  } satisfies {
    items: CommunityFeedItem[]
    nextCursor: string | null
  }
}

export async function listUserPublicCommentsByUserId(db: DatabaseClient, params: {
  cursor?: string | null
  limit?: number
  userId: string
}) {
  const userId = BigInt(params.userId)
  const limit = Math.min(Math.max(params.limit ?? 20, 1), 40)
  const offset = Math.max(Number(params.cursor ?? '0') || 0, 0)

  const rows = await db.select({
    authorAvatarUrl: v1Users.avatarUrl,
    authorNickname: v1Users.nickname,
    authorUsername: v1Users.username,
    boardName: v1Boards.name,
    boardSlug: v1Boards.slug,
    content: v1PostComments.content,
    createdAt: v1PostComments.createdAt,
    id: v1PostComments.id,
    postId: v1Posts.id,
    postTitle: v1Posts.title,
  })
    .from(v1PostComments)
    .innerJoin(v1Users, eq(v1Users.id, v1PostComments.authorUserId))
    .innerJoin(v1Posts, eq(v1Posts.id, v1PostComments.postId))
    .innerJoin(v1Boards, eq(v1Boards.id, v1Posts.boardId))
    .where(and(
      eq(v1PostComments.authorUserId, userId),
      eq(v1PostComments.status, 'published'),
      eq(v1PostComments.speakingMode, 'public'),
      eq(v1Posts.status, 'published'),
    ))
    .orderBy(desc(v1PostComments.createdAt), desc(v1PostComments.id))
    .offset(offset)
    .limit(limit + 1)

  const hasNext = rows.length > limit
  const items = (hasNext ? rows.slice(0, limit) : rows).map(row => ({
    author: {
      avatarUrl: row.authorAvatarUrl,
      displayName: row.authorNickname,
      isAnonymous: false as const,
      username: row.authorUsername,
    },
    content: row.content,
    createdAt: row.createdAt.toISOString(),
    id: row.id,
    post: {
      boardName: row.boardName,
      boardSlug: row.boardSlug,
      id: row.postId,
      title: row.postTitle,
    },
    speakingMode: 'public' as const,
  }))

  return {
    items,
    nextCursor: hasNext ? String(offset + limit) : null,
  } satisfies {
    items: UserHomeCommentItem[]
    nextCursor: string | null
  }
}

export async function getUserPreferenceSettingsByUserId(
  db: DatabaseClient,
  userId: string,
): Promise<UserPreferenceSettings> {
  const data = await getUserPreferenceTaxonomies(db, BigInt(userId))
  return {
    ...data,
    limits: {
      industries: DEFAULT_INDUSTRY_LIMIT,
      regions: DEFAULT_REGION_LIMIT,
    },
  }
}

export async function getUserFeedPreferenceByUserId(db: DatabaseClient, userId: string): Promise<{
  industrySlugs: string[]
  preferredLanguageCode: string
  protectionModeEnabled: boolean
  regionSlugs: string[]
}> {
  return getUserPreferenceTaxonomies(db, BigInt(userId))
}

export async function updateUserPreferenceSettingsByUserId(
  db: DatabaseClient,
  params: {
    industrySlugs: string[]
    preferredLanguageCode?: string
    protectionModeEnabled: boolean
    regionSlugs: string[]
    userId: string
  },
) {
  const normalizedRegions = [...new Set(params.regionSlugs.map(item => item.trim()).filter(Boolean))]
  const normalizedIndustries = [...new Set(params.industrySlugs.map(item => item.trim()).filter(Boolean))]

  if (normalizedRegions.length > DEFAULT_REGION_LIMIT) {
    throw new Error(`地区最多选择 ${DEFAULT_REGION_LIMIT} 个`)
  }
  if (normalizedIndustries.length > DEFAULT_INDUSTRY_LIMIT) {
    throw new Error(`行业最多选择 ${DEFAULT_INDUSTRY_LIMIT} 个`)
  }

  const userId = BigInt(params.userId)
  const existingPreference = await db.select({
    preferredLanguageCode: v1UserPreferences.preferredLanguageCode,
  }).from(v1UserPreferences).where(eq(v1UserPreferences.userId, userId)).limit(1)
  const preferredLanguageCode = params.preferredLanguageCode
    ? resolveLanguageCode(params.preferredLanguageCode)
    : resolveLanguageCode(existingPreference[0]?.preferredLanguageCode)
  const [regions, industries] = await Promise.all([
    normalizedRegions.length > 0
      ? db
          .select({ id: v1Regions.id, slug: v1Regions.slug })
          .from(v1Regions)
          .where(and(eq(v1Regions.isActive, true), inArray(v1Regions.slug, normalizedRegions)))
      : Promise.resolve([]),
    normalizedIndustries.length > 0
      ? db
          .select({ id: v1Industries.id, slug: v1Industries.slug })
          .from(v1Industries)
          .where(and(eq(v1Industries.isActive, true), inArray(v1Industries.slug, normalizedIndustries)))
      : Promise.resolve([]),
  ])

  if (regions.length !== normalizedRegions.length) {
    throw new Error('存在无效地区，保存失败')
  }
  if (industries.length !== normalizedIndustries.length) {
    throw new Error('存在无效行业，保存失败')
  }

  await db.transaction(async (tx) => {
    await tx.insert(v1UserPreferences).values({
      preferredLanguageCode,
      protectionModeEnabled: params.protectionModeEnabled,
      userId,
    }).onConflictDoUpdate({
      set: {
        preferredLanguageCode,
        protectionModeEnabled: params.protectionModeEnabled,
        updatedAt: new Date(),
      },
      target: v1UserPreferences.userId,
    })

    await tx.delete(v1UserPreferenceRegions).where(eq(v1UserPreferenceRegions.userId, userId))
    if (regions.length > 0) {
      await tx.insert(v1UserPreferenceRegions).values(regions.map(item => ({
        regionId: item.id,
        userId,
      })))
    }

    await tx.delete(v1UserPreferenceIndustries).where(eq(v1UserPreferenceIndustries.userId, userId))
    if (industries.length > 0) {
      await tx.insert(v1UserPreferenceIndustries).values(industries.map(item => ({
        industryId: item.id,
        userId,
      })))
    }
  })

  return getUserPreferenceSettingsByUserId(db, params.userId)
}

export async function getUserSettingsByUserId(db: DatabaseClient, userId: string): Promise<UserSettingsPayload | null> {
  const targetUserId = BigInt(userId)
  const users = await db.select({
    avatarUrl: v1Users.avatarUrl,
    bio: v1Users.bio,
    email: v1Users.email,
    metadata: v1Users.metadata,
    nickname: v1Users.nickname,
    username: v1Users.username,
  }).from(v1Users).where(eq(v1Users.id, targetUserId)).limit(1)

  const user = users[0]
  if (!user) {
    return null
  }

  const settings = normalizeUserCommunitySettings(user.metadata)
  const preferences = await getUserPreferenceSettingsByUserId(db, userId)

  return {
    account: {
      authCenterPath: '/auth/login',
      email: user.email,
      username: user.username,
    },
    emails: settings.emails,
    notifications: settings.notifications,
    preferences,
    privacy: settings.privacy,
    profile: {
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      displayName: user.nickname,
    },
  }
}

export async function updateUserProfileSettingsByUserId(db: DatabaseClient, params: {
  avatarUrl: string | null
  bio: string | null
  displayName: string
  userId: string
}) {
  const nickname = params.displayName.trim()
  if (!nickname) {
    throw new Error('显示名称不能为空')
  }

  const bio = params.bio?.trim() ?? null
  await db.update(v1Users).set({
    avatarUrl: params.avatarUrl,
    bio,
    nickname,
    updatedAt: new Date(),
  }).where(eq(v1Users.id, BigInt(params.userId)))

  return getUserSettingsByUserId(db, params.userId)
}

async function updateUserMetadataSettings(db: DatabaseClient, params: {
  patch: Partial<UserCommunitySettings>
  userId: string
}) {
  const targetUserId = BigInt(params.userId)
  const users = await db.select({
    id: v1Users.id,
    metadata: v1Users.metadata,
  }).from(v1Users).where(eq(v1Users.id, targetUserId)).limit(1)
  const user = users[0]
  if (!user) {
    return null
  }

  const current = normalizeUserCommunitySettings(user.metadata)
  const next: UserCommunitySettings = {
    emails: params.patch.emails ? { ...current.emails, ...params.patch.emails } : current.emails,
    notifications: params.patch.notifications ? { ...current.notifications, ...params.patch.notifications } : current.notifications,
    privacy: params.patch.privacy ? { ...current.privacy, ...params.patch.privacy } : current.privacy,
  }

  await db.update(v1Users).set({
    metadata: JSON.stringify(buildMetadataWithSettings(user.metadata, next)),
    updatedAt: new Date(),
  }).where(eq(v1Users.id, targetUserId))

  return getUserSettingsByUserId(db, params.userId)
}

export async function updateUserPrivacySettingsByUserId(db: DatabaseClient, params: {
  privacy: UserHomePrivacySettings
  userId: string
}) {
  return updateUserMetadataSettings(db, {
    patch: {
      privacy: params.privacy,
    },
    userId: params.userId,
  })
}

export async function updateUserNotificationSettingsByUserId(db: DatabaseClient, params: {
  notifications: UserHomeNotificationSettings
  userId: string
}) {
  return updateUserMetadataSettings(db, {
    patch: {
      notifications: params.notifications,
    },
    userId: params.userId,
  })
}

export async function updateUserEmailSettingsByUserId(db: DatabaseClient, params: {
  emails: UserHomeEmailSettings
  userId: string
}) {
  return updateUserMetadataSettings(db, {
    patch: {
      emails: params.emails,
    },
    userId: params.userId,
  })
}

// ──────────────── 用户主页扩展查询 ────────────────

export async function listUserLikedPostsByUserId(db: DatabaseClient, params: {
  cursor?: string | null
  languageCode?: string
  limit?: number
  userId: string
}) {
  const userId = BigInt(params.userId)
  const limit = Math.min(Math.max(params.limit ?? 20, 1), 40)
  const offset = Math.max(Number(params.cursor ?? '0') || 0, 0)

  const reactionRows = await db.select({ postId: v1PostReactions.postId })
    .from(v1PostReactions)
    .where(and(
      eq(v1PostReactions.userId, userId),
      eq(v1PostReactions.reactionType, 'like'),
    ))
    .orderBy(desc(v1PostReactions.createdAt))
    .offset(offset)
    .limit(limit + 1)

  const hasNext = reactionRows.length > limit
  const postIds = (hasNext ? reactionRows.slice(0, limit) : reactionRows).map(r => r.postId)

  if (postIds.length === 0) {
    return { items: [] as CommunityFeedItem[], nextCursor: null }
  }

  const items = await listPublishedPosts(db, {
    languageCode: params.languageCode,
    limit: postIds.length,
    postIds,
  })

  return {
    items,
    nextCursor: hasNext ? String(offset + limit) : null,
  }
}

export async function listUserFavoritedPostsByUserId(db: DatabaseClient, params: {
  cursor?: string | null
  languageCode?: string
  limit?: number
  userId: string
}) {
  const userId = BigInt(params.userId)
  const limit = Math.min(Math.max(params.limit ?? 20, 1), 40)
  const offset = Math.max(Number(params.cursor ?? '0') || 0, 0)

  const favoriteRows = await db.select({ postId: v1PostFavorites.postId })
    .from(v1PostFavorites)
    .where(eq(v1PostFavorites.userId, userId))
    .orderBy(desc(v1PostFavorites.createdAt))
    .offset(offset)
    .limit(limit + 1)

  const hasNext = favoriteRows.length > limit
  const postIds = (hasNext ? favoriteRows.slice(0, limit) : favoriteRows).map(r => r.postId)

  if (postIds.length === 0) {
    return { items: [] as CommunityFeedItem[], nextCursor: null }
  }

  const items = await listPublishedPosts(db, {
    languageCode: params.languageCode,
    limit: postIds.length,
    postIds,
  })

  return {
    items,
    nextCursor: hasNext ? String(offset + limit) : null,
  }
}

export async function listUserFollowingUsersByUserId(db: DatabaseClient, params: {
  cursor?: string | null
  limit?: number
  userId: string
}) {
  const userId = BigInt(params.userId)
  const limit = Math.min(Math.max(params.limit ?? 20, 1), 40)
  const offset = Math.max(Number(params.cursor ?? '0') || 0, 0)

  const followRows = await db.select({
    createdAt: v1UserFollows.createdAt,
    targetId: v1UserFollows.targetId,
  })
    .from(v1UserFollows)
    .where(and(
      eq(v1UserFollows.userId, userId),
      eq(v1UserFollows.targetType, 'user'),
    ))
    .orderBy(desc(v1UserFollows.createdAt))
    .offset(offset)
    .limit(limit + 1)

  const hasNext = followRows.length > limit
  const sliced = hasNext ? followRows.slice(0, limit) : followRows
  const targetIds = sliced.map(r => BigInt(r.targetId))

  if (targetIds.length === 0) {
    return { items: [] as UserHomeFollowUserItem[], nextCursor: null }
  }

  const users = await db.select({
    avatarUrl: v1Users.avatarUrl,
    id: v1Users.id,
    nickname: v1Users.nickname,
    username: v1Users.username,
  })
    .from(v1Users)
    .where(inArray(v1Users.id, targetIds))

  const userMap = new Map(users.map(u => [u.id.toString(), u]))
  const items: UserHomeFollowUserItem[] = sliced.map((row) => {
    const u = userMap.get(row.targetId)
    return {
      avatarUrl: u?.avatarUrl ?? null,
      displayName: u?.nickname ?? '未知用户',
      followedAt: row.createdAt.toISOString(),
      id: row.targetId,
      username: u?.username ?? '',
    }
  }).filter(item => item.username)

  return {
    items,
    nextCursor: hasNext ? String(offset + limit) : null,
  }
}

export async function listUserFollowersByUserId(db: DatabaseClient, params: {
  cursor?: string | null
  limit?: number
  userId: string
}) {
  const userId = BigInt(params.userId)
  const limit = Math.min(Math.max(params.limit ?? 20, 1), 40)
  const offset = Math.max(Number(params.cursor ?? '0') || 0, 0)

  const followerRows = await db.select({
    createdAt: v1UserFollows.createdAt,
    userId: v1UserFollows.userId,
  })
    .from(v1UserFollows)
    .where(and(
      eq(v1UserFollows.targetType, 'user'),
      eq(v1UserFollows.targetId, userId.toString()),
    ))
    .orderBy(desc(v1UserFollows.createdAt))
    .offset(offset)
    .limit(limit + 1)

  const hasNext = followerRows.length > limit
  const sliced = hasNext ? followerRows.slice(0, limit) : followerRows
  const followerUserIds = sliced.map(r => r.userId).filter((id): id is bigint => id !== null)

  if (followerUserIds.length === 0) {
    return { items: [] as UserHomeFollowUserItem[], nextCursor: null }
  }

  const users = await db.select({
    avatarUrl: v1Users.avatarUrl,
    id: v1Users.id,
    nickname: v1Users.nickname,
    username: v1Users.username,
  })
    .from(v1Users)
    .where(inArray(v1Users.id, followerUserIds))

  const userMap = new Map(users.map(u => [u.id.toString(), u]))
  const items: UserHomeFollowUserItem[] = sliced.filter(row => row.userId !== null).map((row) => {
    const u = userMap.get(row.userId!.toString())
    return {
      avatarUrl: u?.avatarUrl ?? null,
      displayName: u?.nickname ?? '未知用户',
      followedAt: row.createdAt.toISOString(),
      id: row.userId!.toString(),
      username: u?.username ?? '',
    }
  }).filter(item => item.username)

  return {
    items,
    nextCursor: hasNext ? String(offset + limit) : null,
  }
}

export async function listUserFootprintByUserId(db: DatabaseClient, params: {
  cursor?: string | null
  languageCode?: string
  limit?: number
  userId: bigint
}) {
  const limit = Math.min(Math.max(params.limit ?? 20, 1), 40)
  const offset = Math.max(Number(params.cursor ?? '0') || 0, 0)
  const visitorId = params.userId.toString()

  // Get most recently visited posts, ordered by latest visit date
  const visitRows = await db
    .select({
      lastVisit: sql<string>`max(${v1PostPageVisits.visitDate})`.as('last_visit'),
      postId: v1PostPageVisits.postId,
    })
    .from(v1PostPageVisits)
    .where(eq(v1PostPageVisits.visitorId, visitorId))
    .groupBy(v1PostPageVisits.postId)
    .orderBy(desc(sql`max(${v1PostPageVisits.visitDate})`))
    .offset(offset)
    .limit(limit + 1)

  const hasNext = visitRows.length > limit
  const sliced = hasNext ? visitRows.slice(0, limit) : visitRows
  const postIds = sliced.map(r => r.postId)

  if (postIds.length === 0) {
    return { items: [] as CommunityFeedItem[], nextCursor: null }
  }

  const items = await listPublishedPosts(db, {
    languageCode: params.languageCode,
    limit: postIds.length,
    postIds,
  })

  // Reorder items to match visit date order
  const orderMap = new Map(postIds.map((id, idx) => [id, idx]))
  items.sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0))

  return {
    items,
    nextCursor: hasNext ? String(offset + limit) : null,
  }
}

export async function checkUserFollowsTarget(db: DatabaseClient, userId: string, targetUserId: string): Promise<boolean> {
  const rows = await db.select({ id: v1UserFollows.id })
    .from(v1UserFollows)
    .where(and(
      eq(v1UserFollows.userId, BigInt(userId)),
      eq(v1UserFollows.targetType, 'user'),
      eq(v1UserFollows.targetId, targetUserId),
    ))
    .limit(1)
  return rows.length > 0
}
