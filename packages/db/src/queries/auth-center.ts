import type { DatabaseClient } from '../client'
import { and, count, desc, eq, ilike, isNull, ne, or, sql } from 'drizzle-orm'

import {
  v1AuditLogs,
  v1BrowseHistories,
  v1OAuthAccounts,
  v1UserBlocks,
  v1UserPreferences,
  v1Users,
} from '../schema'
import { countBrowseHistoriesByUserId, countUnreadNotificationsByUserId } from './auth-activity'
import { resolveLanguageCode } from './language'

export type AuthCenterGender = 'female' | 'male' | 'unspecified'
export type AuthCenterThemeMode = 'dark' | 'light' | 'system'
export type AuthCenterVisibility = 'followers' | 'private' | 'public'
export type AuthCenterCircleNotificationFrequency = 'all' | 'new_posts' | 'none'
export type AuthCenterOAuthProvider = 'github' | 'google'

export interface AuthCenterSocialLinks {
  reddit: string | null
  twitter: string | null
  xiaohongshu: string | null
  youtube: string | null
}

export interface AuthCenterPrivacySettings {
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

export interface AuthCenterNotificationSettings {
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
  notifications: AuthCenterNotificationSettings
  preferences: {
    displayLanguage: string
    openPostInNewTab: boolean
    themeMode: AuthCenterThemeMode
  }
  privacy: AuthCenterPrivacySettings
  profile: {
    avatarUrl: string | null
    bio: string | null
    displayName: string
    socialLinks: AuthCenterSocialLinks
  }
}

export interface OAuthAccountRecord {
  linkedAt: string
  provider: AuthCenterOAuthProvider
  providerAvatarUrl: string | null
  providerEmail: string | null
  providerLogin: string | null
  providerName: string | null
}

export interface BlockedUserRecord {
  avatarUrl: string | null
  blockedAt: string
  id: string
  nickname: string
  username: string
}

export interface AuthCenterUserSearchRecord {
  avatarUrl: string | null
  id: string
  isBlocked: boolean
  nickname: string
  username: string
}

interface AuthCenterMetadataSettings {
  account: {
    gender: AuthCenterGender
    twoFactorEnabled: boolean
  }
  notifications: Omit<AuthCenterNotificationSettings, 'unreadCount'>
  preferences: {
    displayLanguage: string
    openPostInNewTab: boolean
    themeMode: AuthCenterThemeMode
  }
  privacy: Omit<AuthCenterPrivacySettings, 'blockedCount'>
  profile: {
    socialLinks: AuthCenterSocialLinks
  }
}

const DEFAULT_SOCIAL_LINKS: AuthCenterSocialLinks = {
  reddit: null,
  twitter: null,
  xiaohongshu: null,
  youtube: null,
}

const DEFAULT_ACTIVITY_VISIBILITY: AuthCenterPrivacySettings['activityVisibility'] = {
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

const DEFAULT_METADATA_SETTINGS: AuthCenterMetadataSettings = {
  account: {
    gender: 'unspecified',
    twoFactorEnabled: false,
  },
  notifications: {
    circleNotificationFrequency: 'all',
    commentFavorite: true,
    commentLike: true,
    commentReply: true,
    newFollower: true,
    postComment: true,
    postFavorite: true,
    postLike: true,
    systemAnnouncement: true,
    workAnniversary: true,
  },
  preferences: {
    displayLanguage: 'zh-CN',
    openPostInNewTab: false,
    themeMode: 'system',
  },
  privacy: {
    activityVisibility: DEFAULT_ACTIVITY_VISIBILITY,
    profileVisible: true,
  },
  profile: {
    socialLinks: DEFAULT_SOCIAL_LINKS,
  },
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

function pickBoolean(value: unknown, fallback: boolean) {
  return typeof value === 'boolean' ? value : fallback
}

function pickNullableString(value: unknown) {
  if (typeof value !== 'string') {
    return null
  }
  const normalized = value.trim()
  return normalized || null
}

function pickVisibility(value: unknown, fallback: AuthCenterVisibility): AuthCenterVisibility {
  return value === 'public' || value === 'followers' || value === 'private' ? value : fallback
}

function pickThemeMode(value: unknown, fallback: AuthCenterThemeMode): AuthCenterThemeMode {
  return value === 'light' || value === 'dark' || value === 'system' ? value : fallback
}

function pickGender(value: unknown, fallback: AuthCenterGender): AuthCenterGender {
  return value === 'male' || value === 'female' || value === 'unspecified' ? value : fallback
}

function pickCircleNotificationFrequency(
  value: unknown,
  fallback: AuthCenterCircleNotificationFrequency,
): AuthCenterCircleNotificationFrequency {
  return value === 'all' || value === 'new_posts' || value === 'none' ? value : fallback
}

function normalizeMetadataSettings(rawMetadata: string | null, fallbackLanguage: string): AuthCenterMetadataSettings {
  const metadata = parseSafeMetadata(rawMetadata)
  const authCenter = (metadata.authCenter ?? {}) as Record<string, unknown>
  const account = (authCenter.account ?? {}) as Record<string, unknown>
  const notifications = (authCenter.notifications ?? {}) as Record<string, unknown>
  const preferences = (authCenter.preferences ?? {}) as Record<string, unknown>
  const privacy = (authCenter.privacy ?? {}) as Record<string, unknown>
  const profile = (authCenter.profile ?? {}) as Record<string, unknown>
  const socialLinks = (profile.socialLinks ?? {}) as Record<string, unknown>
  const activityVisibility = (privacy.activityVisibility ?? {}) as Record<string, unknown>
  const legacySettings = (metadata.settings ?? {}) as Record<string, unknown>
  const legacyPrivacy = (legacySettings.privacy ?? {}) as Record<string, unknown>

  return {
    account: {
      gender: pickGender(account.gender, DEFAULT_METADATA_SETTINGS.account.gender),
      twoFactorEnabled: pickBoolean(account.twoFactorEnabled, DEFAULT_METADATA_SETTINGS.account.twoFactorEnabled),
    },
    notifications: {
      circleNotificationFrequency: pickCircleNotificationFrequency(
        notifications.circleNotificationFrequency,
        DEFAULT_METADATA_SETTINGS.notifications.circleNotificationFrequency,
      ),
      commentFavorite: pickBoolean(notifications.commentFavorite, DEFAULT_METADATA_SETTINGS.notifications.commentFavorite),
      commentLike: pickBoolean(notifications.commentLike, DEFAULT_METADATA_SETTINGS.notifications.commentLike),
      commentReply: pickBoolean(notifications.commentReply, DEFAULT_METADATA_SETTINGS.notifications.commentReply),
      newFollower: pickBoolean(notifications.newFollower, DEFAULT_METADATA_SETTINGS.notifications.newFollower),
      postComment: pickBoolean(notifications.postComment, DEFAULT_METADATA_SETTINGS.notifications.postComment),
      postFavorite: pickBoolean(notifications.postFavorite, DEFAULT_METADATA_SETTINGS.notifications.postFavorite),
      postLike: pickBoolean(notifications.postLike, DEFAULT_METADATA_SETTINGS.notifications.postLike),
      systemAnnouncement: pickBoolean(
        notifications.systemAnnouncement,
        DEFAULT_METADATA_SETTINGS.notifications.systemAnnouncement,
      ),
      workAnniversary: pickBoolean(notifications.workAnniversary, DEFAULT_METADATA_SETTINGS.notifications.workAnniversary),
    },
    preferences: {
      displayLanguage: resolveLanguageCode(
        typeof preferences.displayLanguage === 'string' ? preferences.displayLanguage : fallbackLanguage,
      ),
      openPostInNewTab: pickBoolean(
        preferences.openPostInNewTab,
        DEFAULT_METADATA_SETTINGS.preferences.openPostInNewTab,
      ),
      themeMode: pickThemeMode(preferences.themeMode, DEFAULT_METADATA_SETTINGS.preferences.themeMode),
    },
    privacy: {
      activityVisibility: {
        commentFavorites: pickVisibility(
          activityVisibility.commentFavorites,
          DEFAULT_METADATA_SETTINGS.privacy.activityVisibility.commentFavorites,
        ),
        commentLikes: pickVisibility(
          activityVisibility.commentLikes,
          DEFAULT_METADATA_SETTINGS.privacy.activityVisibility.commentLikes,
        ),
        commentReplies: pickVisibility(
          activityVisibility.commentReplies,
          DEFAULT_METADATA_SETTINGS.privacy.activityVisibility.commentReplies,
        ),
        followCircles: pickVisibility(
          activityVisibility.followCircles,
          DEFAULT_METADATA_SETTINGS.privacy.activityVisibility.followCircles,
        ),
        followCompanies: pickVisibility(
          activityVisibility.followCompanies,
          DEFAULT_METADATA_SETTINGS.privacy.activityVisibility.followCompanies,
        ),
        followUsers: pickVisibility(
          activityVisibility.followUsers,
          DEFAULT_METADATA_SETTINGS.privacy.activityVisibility.followUsers,
        ),
        followers: pickVisibility(
          activityVisibility.followers,
          DEFAULT_METADATA_SETTINGS.privacy.activityVisibility.followers,
        ),
        following: pickVisibility(
          activityVisibility.following,
          DEFAULT_METADATA_SETTINGS.privacy.activityVisibility.following,
        ),
        postComments: pickVisibility(
          activityVisibility.postComments,
          DEFAULT_METADATA_SETTINGS.privacy.activityVisibility.postComments,
        ),
        postFavorites: pickVisibility(
          activityVisibility.postFavorites,
          DEFAULT_METADATA_SETTINGS.privacy.activityVisibility.postFavorites,
        ),
        postLikes: pickVisibility(
          activityVisibility.postLikes,
          DEFAULT_METADATA_SETTINGS.privacy.activityVisibility.postLikes,
        ),
      },
      profileVisible: pickBoolean(
        privacy.profileVisible,
        pickBoolean(legacyPrivacy.profileVisible, DEFAULT_METADATA_SETTINGS.privacy.profileVisible),
      ),
    },
    profile: {
      socialLinks: {
        reddit: pickNullableString(socialLinks.reddit),
        twitter: pickNullableString(socialLinks.twitter),
        xiaohongshu: pickNullableString(socialLinks.xiaohongshu),
        youtube: pickNullableString(socialLinks.youtube),
      },
    },
  }
}

function buildMetadataWithSettings(
  rawMetadata: string | null,
  next: AuthCenterMetadataSettings,
) {
  const metadata = parseSafeMetadata(rawMetadata)
  const currentLegacySettings = (metadata.settings ?? {}) as Record<string, unknown>
  const currentLegacyPrivacy = (currentLegacySettings.privacy ?? {}) as Record<string, unknown>
  const currentLegacyNotifications = (currentLegacySettings.notifications ?? {}) as Record<string, unknown>

  const legacyPrivacy = {
    ...currentLegacyPrivacy,
    allowFollow: next.privacy.activityVisibility.followers !== 'private',
    allowSearchEngineIndex: next.privacy.profileVisible,
    profileVisible: next.privacy.profileVisible,
    showPublicComments: next.privacy.activityVisibility.postComments === 'public',
    showPublicPosts: next.privacy.profileVisible,
  }

  const legacyNotifications = {
    ...currentLegacyNotifications,
    circleUpdates: next.notifications.circleNotificationFrequency !== 'none',
    commentLiked: next.notifications.commentLike,
    commentMe: next.notifications.postComment,
    mentionMe: next.notifications.commentReply,
    postLiked: next.notifications.postLike,
    replyMe: next.notifications.commentReply,
    systemNotifications: next.notifications.systemAnnouncement,
  }

  return JSON.stringify({
    ...metadata,
    authCenter: next,
    settings: {
      ...currentLegacySettings,
      notifications: legacyNotifications,
      privacy: legacyPrivacy,
    },
  })
}

async function resolvePreferredLanguageCode(db: DatabaseClient, userId: bigint) {
  const rows = await db.select({
    preferredLanguageCode: v1UserPreferences.preferredLanguageCode,
  }).from(v1UserPreferences).where(eq(v1UserPreferences.userId, userId)).limit(1)

  return resolveLanguageCode(rows[0]?.preferredLanguageCode)
}

export async function getAuthCenterSettingsByUserId(
  db: DatabaseClient,
  userId: string,
): Promise<AuthCenterSettingsPayload | null> {
  const targetUserId = BigInt(userId)
  const users = await db.select({
    avatarUrl: v1Users.avatarUrl,
    bio: v1Users.bio,
    email: v1Users.email,
    isVerified: v1Users.isVerified,
    metadata: v1Users.metadata,
    nickname: v1Users.nickname,
    passwordHash: v1Users.passwordHash,
    username: v1Users.username,
  }).from(v1Users).where(and(
    eq(v1Users.id, targetUserId),
    isNull(v1Users.deletedAt),
  )).limit(1)

  const user = users[0]
  if (!user) {
    return null
  }

  const [languageCode, providerRows, blockedCountRows, unreadCount, history] = await Promise.all([
    resolvePreferredLanguageCode(db, targetUserId),
    db.select({
      provider: v1OAuthAccounts.provider,
    }).from(v1OAuthAccounts).where(eq(v1OAuthAccounts.userId, targetUserId)),
    db.select({
      total: count(),
    }).from(v1UserBlocks).where(eq(v1UserBlocks.userId, targetUserId)),
    countUnreadNotificationsByUserId(db, userId),
    countBrowseHistoriesByUserId(db, userId),
  ])

  const metadataSettings = normalizeMetadataSettings(user.metadata, languageCode)
  const linkedProviders: Record<AuthCenterOAuthProvider, boolean> = {
    github: false,
    google: false,
  }

  for (const row of providerRows) {
    linkedProviders[row.provider] = true
  }

  return {
    account: {
      email: user.email,
      emailVerified: user.isVerified,
      gender: metadataSettings.account.gender,
      linkedProviders,
      passwordConfigured: Boolean(user.passwordHash),
      twoFactorEnabled: metadataSettings.account.twoFactorEnabled,
      username: user.username,
    },
    history,
    notifications: {
      ...metadataSettings.notifications,
      unreadCount,
    },
    preferences: metadataSettings.preferences,
    privacy: {
      ...metadataSettings.privacy,
      blockedCount: blockedCountRows[0]?.total ?? 0,
    },
    profile: {
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      displayName: user.nickname,
      socialLinks: metadataSettings.profile.socialLinks,
    },
  }
}

export async function listOAuthAccountsByUserId(db: DatabaseClient, userId: string): Promise<OAuthAccountRecord[]> {
  const rows = await db.select({
    linkedAt: v1OAuthAccounts.linkedAt,
    provider: v1OAuthAccounts.provider,
    providerAvatarUrl: v1OAuthAccounts.providerAvatarUrl,
    providerEmail: v1OAuthAccounts.providerEmail,
    providerLogin: v1OAuthAccounts.providerLogin,
    providerName: v1OAuthAccounts.providerName,
  }).from(v1OAuthAccounts).where(eq(v1OAuthAccounts.userId, BigInt(userId))).orderBy(desc(v1OAuthAccounts.linkedAt))

  return rows.map(row => ({
    linkedAt: row.linkedAt.toISOString(),
    provider: row.provider,
    providerAvatarUrl: row.providerAvatarUrl,
    providerEmail: row.providerEmail,
    providerLogin: row.providerLogin,
    providerName: row.providerName,
  }))
}

export async function countOAuthAccountsByUserId(db: DatabaseClient, userId: string) {
  const rows = await db.select({
    total: count(),
  }).from(v1OAuthAccounts).where(eq(v1OAuthAccounts.userId, BigInt(userId)))

  return rows[0]?.total ?? 0
}

export async function getOAuthAccountByProviderUserId(
  db: DatabaseClient,
  params: {
    provider: AuthCenterOAuthProvider
    providerUserId: string
  },
) {
  const rows = await db.select({
    providerAvatarUrl: v1OAuthAccounts.providerAvatarUrl,
    providerEmail: v1OAuthAccounts.providerEmail,
    providerLogin: v1OAuthAccounts.providerLogin,
    providerName: v1OAuthAccounts.providerName,
    userId: v1OAuthAccounts.userId,
  }).from(v1OAuthAccounts).where(and(
    eq(v1OAuthAccounts.provider, params.provider),
    eq(v1OAuthAccounts.providerUserId, params.providerUserId),
  )).limit(1)

  return rows[0] ?? null
}

export async function upsertOAuthAccount(
  db: DatabaseClient,
  params: {
    metadata?: Record<string, unknown>
    provider: AuthCenterOAuthProvider
    providerAvatarUrl?: string | null
    providerEmail?: string | null
    providerLogin?: string | null
    providerName?: string | null
    providerUserId: string
    userId: string
  },
) {
  await db.insert(v1OAuthAccounts).values({
    metadata: params.metadata,
    provider: params.provider,
    providerAvatarUrl: params.providerAvatarUrl ?? null,
    providerEmail: params.providerEmail ?? null,
    providerLogin: params.providerLogin ?? null,
    providerName: params.providerName ?? null,
    providerUserId: params.providerUserId,
    userId: BigInt(params.userId),
  }).onConflictDoUpdate({
    set: {
      metadata: params.metadata,
      providerAvatarUrl: params.providerAvatarUrl ?? null,
      providerEmail: params.providerEmail ?? null,
      providerLogin: params.providerLogin ?? null,
      providerName: params.providerName ?? null,
      updatedAt: new Date(),
    },
    target: [v1OAuthAccounts.provider, v1OAuthAccounts.providerUserId],
  })
}

export async function removeOAuthAccountByProvider(
  db: DatabaseClient,
  params: {
    provider: AuthCenterOAuthProvider
    userId: string
  },
) {
  const rows = await db.delete(v1OAuthAccounts).where(and(
    eq(v1OAuthAccounts.userId, BigInt(params.userId)),
    eq(v1OAuthAccounts.provider, params.provider),
  )).returning({
    id: v1OAuthAccounts.id,
  })

  return rows.length > 0
}

export async function purgeAuthCenterUserDataByUserId(db: DatabaseClient, userId: string) {
  const targetUserId = BigInt(userId)

  await db.transaction(async (tx) => {
    await tx.delete(v1OAuthAccounts).where(eq(v1OAuthAccounts.userId, targetUserId))
    await tx.delete(v1BrowseHistories).where(eq(v1BrowseHistories.userId, targetUserId))
    await tx.delete(v1UserBlocks).where(or(
      eq(v1UserBlocks.userId, targetUserId),
      eq(v1UserBlocks.blockedUserId, targetUserId),
    ))
  })
}

export async function updateAuthCenterAccountByUserId(
  db: DatabaseClient,
  params: {
    gender: AuthCenterGender
    twoFactorEnabled?: boolean
    userId: string
    username?: string
  },
) {
  const targetUserId = BigInt(params.userId)
  const [currentRows, preferredLanguageCode] = await Promise.all([
    db.select({
      metadata: v1Users.metadata,
    }).from(v1Users).where(and(
      eq(v1Users.id, targetUserId),
      isNull(v1Users.deletedAt),
    )).limit(1),
    resolvePreferredLanguageCode(db, targetUserId),
  ])

  const current = currentRows[0]
  if (!current) {
    return null
  }

  const currentSettings = normalizeMetadataSettings(current.metadata, preferredLanguageCode)
  const nextSettings: AuthCenterMetadataSettings = {
    ...currentSettings,
    account: {
      gender: params.gender,
      twoFactorEnabled: params.twoFactorEnabled ?? currentSettings.account.twoFactorEnabled,
    },
  }

  await db.update(v1Users).set({
    metadata: buildMetadataWithSettings(current.metadata, nextSettings),
    ...(params.username ? { username: params.username.trim().toLowerCase() } : {}),
    updatedAt: new Date(),
  }).where(eq(v1Users.id, targetUserId))

  return getAuthCenterSettingsByUserId(db, params.userId)
}

export async function updateAuthCenterProfileByUserId(
  db: DatabaseClient,
  params: {
    avatarUrl: string | null
    bio: string | null
    displayName: string
    socialLinks: AuthCenterSocialLinks
    userId: string
  },
) {
  const targetUserId = BigInt(params.userId)
  const [currentRows, preferredLanguageCode] = await Promise.all([
    db.select({
      metadata: v1Users.metadata,
    }).from(v1Users).where(and(
      eq(v1Users.id, targetUserId),
      isNull(v1Users.deletedAt),
    )).limit(1),
    resolvePreferredLanguageCode(db, targetUserId),
  ])

  const current = currentRows[0]
  if (!current) {
    return null
  }

  const currentSettings = normalizeMetadataSettings(current.metadata, preferredLanguageCode)
  const nextSettings: AuthCenterMetadataSettings = {
    ...currentSettings,
    profile: {
      socialLinks: params.socialLinks,
    },
  }

  await db.update(v1Users).set({
    avatarUrl: params.avatarUrl,
    bio: params.bio,
    metadata: buildMetadataWithSettings(current.metadata, nextSettings),
    nickname: params.displayName.trim(),
    updatedAt: new Date(),
  }).where(eq(v1Users.id, targetUserId))

  return getAuthCenterSettingsByUserId(db, params.userId)
}

export async function updateAuthCenterPrivacyByUserId(
  db: DatabaseClient,
  params: {
    privacy: Omit<AuthCenterPrivacySettings, 'blockedCount'>
    userId: string
  },
) {
  const targetUserId = BigInt(params.userId)
  const [currentRows, preferredLanguageCode] = await Promise.all([
    db.select({
      metadata: v1Users.metadata,
    }).from(v1Users).where(and(
      eq(v1Users.id, targetUserId),
      isNull(v1Users.deletedAt),
    )).limit(1),
    resolvePreferredLanguageCode(db, targetUserId),
  ])

  const current = currentRows[0]
  if (!current) {
    return null
  }

  const currentSettings = normalizeMetadataSettings(current.metadata, preferredLanguageCode)
  const nextSettings: AuthCenterMetadataSettings = {
    ...currentSettings,
    privacy: params.privacy,
  }

  await db.update(v1Users).set({
    metadata: buildMetadataWithSettings(current.metadata, nextSettings),
    updatedAt: new Date(),
  }).where(eq(v1Users.id, targetUserId))

  return getAuthCenterSettingsByUserId(db, params.userId)
}

export async function updateAuthCenterPreferencesByUserId(
  db: DatabaseClient,
  params: {
    preferences: AuthCenterSettingsPayload['preferences']
    userId: string
  },
) {
  const targetUserId = BigInt(params.userId)
  const [currentRows, _preferredLanguageCode] = await Promise.all([
    db.select({
      metadata: v1Users.metadata,
    }).from(v1Users).where(and(
      eq(v1Users.id, targetUserId),
      isNull(v1Users.deletedAt),
    )).limit(1),
    resolvePreferredLanguageCode(db, targetUserId),
  ])

  const current = currentRows[0]
  if (!current) {
    return null
  }

  const currentSettings = normalizeMetadataSettings(current.metadata, params.preferences.displayLanguage)
  const nextSettings: AuthCenterMetadataSettings = {
    ...currentSettings,
    preferences: {
      displayLanguage: resolveLanguageCode(params.preferences.displayLanguage),
      openPostInNewTab: params.preferences.openPostInNewTab,
      themeMode: params.preferences.themeMode,
    },
  }

  await db.transaction(async (tx) => {
    await tx.update(v1Users).set({
      metadata: buildMetadataWithSettings(current.metadata, nextSettings),
      updatedAt: new Date(),
    }).where(eq(v1Users.id, targetUserId))

    await tx.insert(v1UserPreferences).values({
      preferredLanguageCode: nextSettings.preferences.displayLanguage,
      userId: targetUserId,
    }).onConflictDoUpdate({
      set: {
        preferredLanguageCode: nextSettings.preferences.displayLanguage,
        updatedAt: new Date(),
      },
      target: v1UserPreferences.userId,
    })
  })

  return getAuthCenterSettingsByUserId(db, params.userId)
}

export async function updateAuthCenterNotificationSettingsByUserId(
  db: DatabaseClient,
  params: {
    notifications: Omit<AuthCenterNotificationSettings, 'unreadCount'>
    userId: string
  },
) {
  const targetUserId = BigInt(params.userId)
  const [currentRows, preferredLanguageCode] = await Promise.all([
    db.select({
      metadata: v1Users.metadata,
    }).from(v1Users).where(and(
      eq(v1Users.id, targetUserId),
      isNull(v1Users.deletedAt),
    )).limit(1),
    resolvePreferredLanguageCode(db, targetUserId),
  ])

  const current = currentRows[0]
  if (!current) {
    return null
  }

  const currentSettings = normalizeMetadataSettings(current.metadata, preferredLanguageCode)
  const nextSettings: AuthCenterMetadataSettings = {
    ...currentSettings,
    notifications: params.notifications,
  }

  await db.update(v1Users).set({
    metadata: buildMetadataWithSettings(current.metadata, nextSettings),
    updatedAt: new Date(),
  }).where(eq(v1Users.id, targetUserId))

  return getAuthCenterSettingsByUserId(db, params.userId)
}

export async function listBlockedUsersByUserId(db: DatabaseClient, userId: string): Promise<BlockedUserRecord[]> {
  const rows = await db.select({
    avatarUrl: v1Users.avatarUrl,
    blockedAt: v1UserBlocks.createdAt,
    id: v1Users.id,
    nickname: v1Users.nickname,
    username: v1Users.username,
  }).from(v1UserBlocks).innerJoin(
    v1Users,
    eq(v1Users.id, v1UserBlocks.blockedUserId),
  ).where(eq(v1UserBlocks.userId, BigInt(userId))).orderBy(desc(v1UserBlocks.createdAt))

  return rows.map(row => ({
    avatarUrl: row.avatarUrl,
    blockedAt: row.blockedAt.toISOString(),
    id: row.id.toString(),
    nickname: row.nickname,
    username: row.username,
  }))
}

export async function blockUserByUserId(
  db: DatabaseClient,
  params: {
    blockedUserId: string
    userId: string
  },
) {
  await db.insert(v1UserBlocks).values({
    blockedUserId: BigInt(params.blockedUserId),
    userId: BigInt(params.userId),
  }).onConflictDoNothing()
}

export async function unblockUserByUserId(
  db: DatabaseClient,
  params: {
    blockedUserId: string
    userId: string
  },
) {
  const rows = await db.delete(v1UserBlocks).where(and(
    eq(v1UserBlocks.userId, BigInt(params.userId)),
    eq(v1UserBlocks.blockedUserId, BigInt(params.blockedUserId)),
  )).returning({
    userId: v1UserBlocks.userId,
  })

  return rows.length > 0
}

export async function searchUsersForAuthCenter(
  db: DatabaseClient,
  params: {
    keyword: string
    limit?: number
    userId: string
  },
): Promise<AuthCenterUserSearchRecord[]> {
  const normalizedKeyword = params.keyword.trim()
  if (!normalizedKeyword) {
    return []
  }

  const limit = Math.min(Math.max(params.limit ?? 10, 1), 20)
  const pattern = `%${normalizedKeyword}%`
  const targetUserId = BigInt(params.userId)
  const blockedRows = await db.select({
    blockedUserId: v1UserBlocks.blockedUserId,
  }).from(v1UserBlocks).where(eq(v1UserBlocks.userId, targetUserId))
  const blockedSet = new Set(blockedRows.map(row => row.blockedUserId.toString()))

  const rows = await db.select({
    avatarUrl: v1Users.avatarUrl,
    id: v1Users.id,
    nickname: v1Users.nickname,
    username: v1Users.username,
  }).from(v1Users).where(and(
    ne(v1Users.id, targetUserId),
    eq(v1Users.isBanned, false),
    isNull(v1Users.deletedAt),
    or(
      ilike(v1Users.nickname, pattern),
      ilike(v1Users.username, pattern),
      sql`lower(${v1Users.email}) = ${normalizedKeyword.toLowerCase()}`,
    ),
  )).orderBy(v1Users.nickname).limit(limit)

  return rows.map(row => ({
    avatarUrl: row.avatarUrl,
    id: row.id.toString(),
    isBlocked: blockedSet.has(row.id.toString()),
    nickname: row.nickname,
    username: row.username,
  }))
}

export async function createAuditLog(
  db: DatabaseClient,
  params: {
    action: string
    actorUserId?: string | null
    changes?: Record<string, unknown>
    entityId: string
    entityType: string
    metadata?: Record<string, unknown>
  },
) {
  await db.insert(v1AuditLogs).values({
    action: params.action,
    actorUserId: params.actorUserId ? BigInt(params.actorUserId) : null,
    changes: params.changes,
    entityId: params.entityId,
    entityType: params.entityType,
    metadata: params.metadata,
  })
}
