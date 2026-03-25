import type { DatabaseClient } from '../client'
import { eq, or, sql } from 'drizzle-orm'

import { v1AnonymousIdentities, v1AnonymousTokens, v1Users } from '../schema'

export interface AuthUserRecord {
  avatarUrl: string | null
  deletedAt: Date | null
  email: string
  id: bigint
  isBanned: boolean
  isVerified: boolean
  metadata: string | null
  nickname: string
  passwordHash: string | null
  pwdChangeCount: number
  pwdHashVersion: number
  pwdResetCount: number
  userSalt: string
  username: string
  lastPwdChangeAt: Date | null
  lastPwdResetAt: Date | null
}

export interface CreateAuthUserInput {
  email: string
  nickname: string
  passwordHash: string | null
  username: string
}

export interface UpsertAnonymousIdentityInput {
  anonymousId: string
}

export interface AnonymousIdentityRecord {
  actived: boolean
  anonymousId: string
  id: string
}

export interface CreateAnonymousTokenInput {
  anonymousIdentityId: string
  expiredAt: Date
  metadata?: Record<string, unknown>
  tokenHash: string
}

export async function getAuthUserByAccount(db: DatabaseClient, account: string): Promise<AuthUserRecord | null> {
  const normalizedAccount = account.trim()
  const normalizedUsername = normalizedAccount.toLowerCase()
  const lowerAccount = normalizedAccount.toLowerCase()

  const rows = await db
    .select({
      avatarUrl: v1Users.avatarUrl,
      deletedAt: v1Users.deletedAt,
      email: v1Users.email,
      id: v1Users.id,
      isBanned: v1Users.isBanned,
      isVerified: v1Users.isVerified,
      lastPwdChangeAt: v1Users.lastPwdChangeAt,
      lastPwdResetAt: v1Users.lastPwdResetAt,
      metadata: v1Users.metadata,
      nickname: v1Users.nickname,
      passwordHash: v1Users.passwordHash,
      pwdChangeCount: v1Users.pwdChangeCount,
      pwdHashVersion: v1Users.pwdHashVersion,
      pwdResetCount: v1Users.pwdResetCount,
      userSalt: v1Users.userSalt,
      username: v1Users.username,
    })
    .from(v1Users)
    .where(or(sql`lower(${v1Users.username}) = ${normalizedUsername}`, sql`lower(${v1Users.email}) = ${lowerAccount}`))
    .limit(1)

  return rows[0] ?? null
}

export async function getAuthUserByEmail(db: DatabaseClient, email: string): Promise<AuthUserRecord | null> {
  const rows = await db
    .select({
      avatarUrl: v1Users.avatarUrl,
      deletedAt: v1Users.deletedAt,
      email: v1Users.email,
      id: v1Users.id,
      isBanned: v1Users.isBanned,
      isVerified: v1Users.isVerified,
      lastPwdChangeAt: v1Users.lastPwdChangeAt,
      lastPwdResetAt: v1Users.lastPwdResetAt,
      metadata: v1Users.metadata,
      nickname: v1Users.nickname,
      passwordHash: v1Users.passwordHash,
      pwdChangeCount: v1Users.pwdChangeCount,
      pwdHashVersion: v1Users.pwdHashVersion,
      pwdResetCount: v1Users.pwdResetCount,
      userSalt: v1Users.userSalt,
      username: v1Users.username,
    })
    .from(v1Users)
    .where(sql`lower(${v1Users.email}) = ${email.trim().toLowerCase()}`)
    .limit(1)

  return rows[0] ?? null
}

export async function getAuthUserById(db: DatabaseClient, userId: bigint): Promise<AuthUserRecord | null> {
  const rows = await db
    .select({
      avatarUrl: v1Users.avatarUrl,
      deletedAt: v1Users.deletedAt,
      email: v1Users.email,
      id: v1Users.id,
      isBanned: v1Users.isBanned,
      isVerified: v1Users.isVerified,
      lastPwdChangeAt: v1Users.lastPwdChangeAt,
      lastPwdResetAt: v1Users.lastPwdResetAt,
      metadata: v1Users.metadata,
      nickname: v1Users.nickname,
      passwordHash: v1Users.passwordHash,
      pwdChangeCount: v1Users.pwdChangeCount,
      pwdHashVersion: v1Users.pwdHashVersion,
      pwdResetCount: v1Users.pwdResetCount,
      userSalt: v1Users.userSalt,
      username: v1Users.username,
    })
    .from(v1Users)
    .where(eq(v1Users.id, userId))
    .limit(1)

  return rows[0] ?? null
}

export async function getAuthUserByUsername(db: DatabaseClient, username: string): Promise<AuthUserRecord | null> {
  const normalizedUsername = username.trim().toLowerCase()
  const rows = await db
    .select({
      avatarUrl: v1Users.avatarUrl,
      deletedAt: v1Users.deletedAt,
      email: v1Users.email,
      id: v1Users.id,
      isBanned: v1Users.isBanned,
      isVerified: v1Users.isVerified,
      lastPwdChangeAt: v1Users.lastPwdChangeAt,
      lastPwdResetAt: v1Users.lastPwdResetAt,
      metadata: v1Users.metadata,
      nickname: v1Users.nickname,
      passwordHash: v1Users.passwordHash,
      pwdChangeCount: v1Users.pwdChangeCount,
      pwdHashVersion: v1Users.pwdHashVersion,
      pwdResetCount: v1Users.pwdResetCount,
      userSalt: v1Users.userSalt,
      username: v1Users.username,
    })
    .from(v1Users)
    .where(sql`lower(${v1Users.username}) = ${normalizedUsername}`)
    .limit(1)

  return rows[0] ?? null
}

export async function createAuthUser(db: DatabaseClient, input: CreateAuthUserInput): Promise<AuthUserRecord> {
  const rows = await db.insert(v1Users).values({
    email: input.email.trim().toLowerCase(),
    nickname: input.nickname.trim(),
    passwordHash: input.passwordHash,
    pwdHashVersion: input.passwordHash ? 1 : 0,
    username: input.username.trim().toLowerCase(),
  }).returning({
    avatarUrl: v1Users.avatarUrl,
    deletedAt: v1Users.deletedAt,
    email: v1Users.email,
    id: v1Users.id,
    isBanned: v1Users.isBanned,
    isVerified: v1Users.isVerified,
    lastPwdChangeAt: v1Users.lastPwdChangeAt,
    lastPwdResetAt: v1Users.lastPwdResetAt,
    metadata: v1Users.metadata,
    nickname: v1Users.nickname,
    passwordHash: v1Users.passwordHash,
    pwdChangeCount: v1Users.pwdChangeCount,
    pwdHashVersion: v1Users.pwdHashVersion,
    pwdResetCount: v1Users.pwdResetCount,
    userSalt: v1Users.userSalt,
    username: v1Users.username,
  })

  return rows[0]!
}

export async function updateUserPasswordByReset(
  db: DatabaseClient,
  params: {
    lastPwdResetAt: Date
    passwordHash: string
    pwdResetCount: number
    userId: bigint
  },
) {
  await db.update(v1Users).set({
    lastPwdResetAt: params.lastPwdResetAt,
    passwordHash: params.passwordHash,
    pwdHashVersion: 1,
    pwdResetCount: params.pwdResetCount,
    updatedAt: new Date(),
  }).where(eq(v1Users.id, params.userId))
}

export async function updateUserPassword(
  db: DatabaseClient,
  params: {
    lastPwdChangeAt: Date
    passwordHash: string
    pwdChangeCount: number
    userId: bigint
  },
) {
  await db.update(v1Users).set({
    lastPwdChangeAt: params.lastPwdChangeAt,
    passwordHash: params.passwordHash,
    pwdChangeCount: params.pwdChangeCount,
    pwdHashVersion: 1,
    updatedAt: new Date(),
  }).where(eq(v1Users.id, params.userId))
}

export async function upgradeUserPasswordHash(
  db: DatabaseClient,
  params: {
    passwordHash: string
    userId: bigint
  },
) {
  await db.update(v1Users).set({
    passwordHash: params.passwordHash,
    pwdHashVersion: 1,
    updatedAt: new Date(),
  }).where(eq(v1Users.id, params.userId))
}

export async function verifyAuthUserEmail(
  db: DatabaseClient,
  params: {
    email?: string
    userId: bigint
  },
) {
  await db.update(v1Users).set({
    ...(params.email ? { email: params.email.trim().toLowerCase() } : {}),
    isVerified: true,
    updatedAt: new Date(),
  }).where(eq(v1Users.id, params.userId))
}

export async function softDeleteAuthUser(
  db: DatabaseClient,
  params: {
    email: string
    nickname: string
    userId: bigint
    username: string
  },
) {
  await db.update(v1Users).set({
    avatarUrl: null,
    bio: null,
    deletedAt: new Date(),
    email: params.email,
    isVerified: false,
    metadata: null,
    nickname: params.nickname,
    passwordHash: null,
    updatedAt: new Date(),
    username: params.username,
  }).where(eq(v1Users.id, params.userId))
}

export async function upsertAnonymousIdentity(
  db: DatabaseClient,
  input: UpsertAnonymousIdentityInput,
): Promise<AnonymousIdentityRecord> {
  const now = new Date()
  const rows = await db.insert(v1AnonymousIdentities).values({
    actived: true,
    anonymousId: input.anonymousId,
    lastIssuedAt: now,
  }).onConflictDoUpdate({
    set: {
      lastIssuedAt: now,
      updatedAt: now,
    },
    target: [v1AnonymousIdentities.anonymousId],
  }).returning({
    actived: v1AnonymousIdentities.actived,
    anonymousId: v1AnonymousIdentities.anonymousId,
    id: v1AnonymousIdentities.id,
  })

  return rows[0]!
}

export async function getAnonymousIdentityByAnonymousId(
  db: DatabaseClient,
  anonymousId: string,
): Promise<AnonymousIdentityRecord | null> {
  const rows = await db.select({
    actived: v1AnonymousIdentities.actived,
    anonymousId: v1AnonymousIdentities.anonymousId,
    id: v1AnonymousIdentities.id,
  }).from(v1AnonymousIdentities).where(
    eq(v1AnonymousIdentities.anonymousId, anonymousId),
  ).limit(1)

  return rows[0] ?? null
}

export async function getAnonymousIdentityById(db: DatabaseClient, identityId: string): Promise<AnonymousIdentityRecord | null> {
  const rows = await db.select({
    actived: v1AnonymousIdentities.actived,
    anonymousId: v1AnonymousIdentities.anonymousId,
    id: v1AnonymousIdentities.id,
  }).from(v1AnonymousIdentities).where(eq(v1AnonymousIdentities.id, identityId)).limit(1)

  return rows[0] ?? null
}

export async function createAnonymousToken(db: DatabaseClient, input: CreateAnonymousTokenInput) {
  const now = new Date()
  await db.insert(v1AnonymousTokens).values({
    actived: true,
    anonymousIdentityId: input.anonymousIdentityId,
    expiredAt: input.expiredAt,
    metadata: input.metadata,
    tokenHash: input.tokenHash,
    updatedAt: now,
  })
}
