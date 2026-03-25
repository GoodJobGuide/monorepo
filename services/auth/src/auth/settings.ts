import type { AuthServiceContext } from './common'
import type {
  AuthCenterDetailPayload,
  BlockUserBody,
  BrowseHistoryTrackBody,
  ChangeEmailBody,
  ChangePasswordBody,
  DeleteAccountBody,
  NotificationUpdateBody,
  PreferenceUpdateBody,
  PrivacyUpdateBody,
  ProfileUpdateBody,
  ResetPasswordBody,
  TwoFactorToggleBody,
} from './types'
import {
  blockUserByUserId,
  clearBrowseHistoriesByUserId,
  countOAuthAccountsByUserId,
  createAuditLog,
  getAuthCenterSettingsByUserId,
  getAuthUserByEmail,
  getAuthUserById,
  getAuthUserByUsername,
  listBlockedUsersByUserId,
  listBrowseHistoriesByUserId,
  listNotificationsByUserId,
  listOAuthAccountsByUserId,
  markAllNotificationsReadByUserId,
  purgeAuthCenterUserDataByUserId,
  recordBrowseHistory,
  removeOAuthAccountByProvider,
  searchUsersForAuthCenter,
  softDeleteAuthUser,
  unblockUserByUserId,
  updateAuthCenterAccountByUserId,
  updateAuthCenterNotificationSettingsByUserId,
  updateAuthCenterPreferencesByUserId,
  updateAuthCenterPrivacyByUserId,
  updateAuthCenterProfileByUserId,
  verifyAuthUserEmail,
} from '@goodjob/db'

import bcrypt from 'bcryptjs'
import { createHttpError } from '../http'
import { consumeEmailCodeTicket } from './challenges'
import { getCurrentAuthUser, resolvePasswordAnonymousHash, toSessionUser } from './common'
import { handleChangePasswordFromSession } from './service'
import { clearSession, updateCurrentSessionUser } from './session'

async function loadAuthCenterDetails(context: AuthServiceContext, userId: string): Promise<AuthCenterDetailPayload> {
  const [settings, blockedUsers, histories, linkedOAuthAccounts, notifications] = await Promise.all([
    getAuthCenterSettingsByUserId(context.db, userId),
    listBlockedUsersByUserId(context.db, userId),
    listBrowseHistoriesByUserId(context.db, {
      userId,
    }),
    listOAuthAccountsByUserId(context.db, userId),
    listNotificationsByUserId(context.db, {
      userId,
    }),
  ])

  if (!settings) {
    throw createHttpError(404, 'NOT_FOUND', '用户不存在')
  }

  return {
    blockedUsers,
    histories,
    linkedOAuthAccounts,
    notifications,
    settings,
  }
}

async function syncSessionUser(context: AuthServiceContext, userId: string) {
  const user = await getAuthUserById(context.db, BigInt(userId))
  if (!user || user.deletedAt || user.isBanned) {
    return null
  }

  return updateCurrentSessionUser({
    config: context.config,
    redis: context.redis,
    request: context.request,
    response: context.response,
    user: toSessionUser(user),
  })
}

export async function handleGetAuthCenterDetails(context: AuthServiceContext) {
  const current = await getCurrentAuthUser(context, true)
  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleUpdateAccountSettings(
  context: AuthServiceContext,
  body: {
    gender: 'female' | 'male' | 'unspecified'
    username: string
  },
) {
  const current = await getCurrentAuthUser(context, true)
  const nextUsername = body.username.trim().toLowerCase()
  if (nextUsername !== current.user.username.toLowerCase()) {
    const existing = await getAuthUserByUsername(context.db, nextUsername)
    if (existing && existing.id !== current.user.id && !existing.deletedAt) {
      throw createHttpError(409, 'USERNAME_CONFLICT', '用户名已存在')
    }
  }

  await updateAuthCenterAccountByUserId(context.db, {
    gender: body.gender,
    userId: current.user.id.toString(),
    username: nextUsername,
  })
  await syncSessionUser(context, current.user.id.toString())

  await createAuditLog(context.db, {
    action: 'auth.settings.account.update',
    actorUserId: current.user.id.toString(),
    changes: {
      gender: body.gender,
      username: nextUsername,
    },
    entityId: current.user.id.toString(),
    entityType: 'user',
  })

  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleChangeEmail(context: AuthServiceContext, body: ChangeEmailBody) {
  const current = await getCurrentAuthUser(context, true)
  const nextEmail = body.email.trim().toLowerCase()
  if (nextEmail === current.user.email.toLowerCase()) {
    throw createHttpError(400, 'INVALID_REQUEST', '新邮箱不能与当前邮箱相同')
  }

  const emailExists = await getAuthUserByEmail(context.db, nextEmail)
  if (emailExists && emailExists.id !== current.user.id && !emailExists.deletedAt) {
    throw createHttpError(409, 'EMAIL_CONFLICT', '邮箱已被注册')
  }

  if (current.user.passwordHash && (body.password || body.passwordAnonymousHash)) {
    const currentHash = resolvePasswordAnonymousHash(context.config, body)
    const valid = await bcrypt.compare(currentHash, current.user.passwordHash)
    if (!valid) {
      throw createHttpError(400, 'INVALID_CREDENTIALS', '当前密码错误')
    }
  }
  else if (current.user.passwordHash) {
    throw createHttpError(400, 'INVALID_REQUEST', '修改邮箱需要先输入当前密码')
  }

  await consumeEmailCodeTicket(context.redis, {
    code: body.verificationCode,
    email: nextEmail,
    purpose: 'change_email',
    ticketId: body.verificationTicketId,
    userId: current.user.id.toString(),
  })

  await verifyAuthUserEmail(context.db, {
    email: nextEmail,
    userId: current.user.id,
  })
  await syncSessionUser(context, current.user.id.toString())

  await createAuditLog(context.db, {
    action: 'auth.settings.email.change',
    actorUserId: current.user.id.toString(),
    changes: {
      nextEmail,
    },
    entityId: current.user.id.toString(),
    entityType: 'user',
  })

  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleChangePassword(context: AuthServiceContext, body: ChangePasswordBody) {
  const currentPasswordAnonymousHash = body.currentPassword || body.currentPasswordAnonymousHash
    ? resolvePasswordAnonymousHash(context.config, {
        ...(body.currentPassword ? { password: body.currentPassword } : {}),
        ...(body.currentPasswordAnonymousHash ? { passwordAnonymousHash: body.currentPasswordAnonymousHash } : {}),
      })
    : undefined

  const newPasswordAnonymousHash = resolvePasswordAnonymousHash(context.config, body)

  await handleChangePasswordFromSession(context, {
    newPasswordAnonymousHash,
    ...(currentPasswordAnonymousHash ? { currentPasswordAnonymousHash } : {}),
  })

  const current = await getCurrentAuthUser(context, true)
  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleResetPassword(context: AuthServiceContext, body: ResetPasswordBody) {
  const current = await getCurrentAuthUser(context, true)
  await consumeEmailCodeTicket(context.redis, {
    code: body.verificationCode,
    email: current.user.email,
    purpose: 'password_reset',
    ticketId: body.verificationTicketId,
    userId: current.user.id.toString(),
  })

  const newPasswordAnonymousHash = resolvePasswordAnonymousHash(context.config, body)
  await handleChangePasswordFromSession(context, {
    newPasswordAnonymousHash,
  })

  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleToggleTwoFactor(context: AuthServiceContext, body: TwoFactorToggleBody) {
  const current = await getCurrentAuthUser(context, true)
  const purpose = body.enabled ? 'enable_two_factor' : 'disable_two_factor'

  await consumeEmailCodeTicket(context.redis, {
    code: body.verificationCode,
    email: current.user.email,
    purpose,
    ticketId: body.verificationTicketId,
    userId: current.user.id.toString(),
  })

  await updateAuthCenterAccountByUserId(context.db, {
    gender: (await getAuthCenterSettingsByUserId(context.db, current.user.id.toString()))?.account.gender ?? 'unspecified',
    twoFactorEnabled: body.enabled,
    userId: current.user.id.toString(),
    username: current.user.username,
  })

  await createAuditLog(context.db, {
    action: body.enabled ? 'auth.settings.two_factor.enable' : 'auth.settings.two_factor.disable',
    actorUserId: current.user.id.toString(),
    entityId: current.user.id.toString(),
    entityType: 'user',
  })

  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleUnlinkOAuthProvider(
  context: AuthServiceContext,
  provider: 'github' | 'google',
) {
  const current = await getCurrentAuthUser(context, true)
  const oauthCount = await countOAuthAccountsByUserId(context.db, current.user.id.toString())
  if (!current.user.passwordHash && oauthCount <= 1) {
    throw createHttpError(400, 'LAST_AUTH_METHOD', '不能解绑最后一个可用登录方式')
  }

  const removed = await removeOAuthAccountByProvider(context.db, {
    provider,
    userId: current.user.id.toString(),
  })

  if (!removed) {
    throw createHttpError(404, 'NOT_FOUND', '该授权方式尚未绑定')
  }

  await createAuditLog(context.db, {
    action: 'auth.settings.oauth.unlink',
    actorUserId: current.user.id.toString(),
    changes: {
      provider,
    },
    entityId: current.user.id.toString(),
    entityType: 'user',
  })

  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleDeleteAccount(context: AuthServiceContext, body: DeleteAccountBody) {
  const current = await getCurrentAuthUser(context, true)

  await consumeEmailCodeTicket(context.redis, {
    code: body.verificationCode,
    email: current.user.email,
    purpose: 'delete_account',
    ticketId: body.verificationTicketId,
    userId: current.user.id.toString(),
  })

  if (current.user.passwordHash && (body.password || body.passwordAnonymousHash)) {
    const passwordHash = resolvePasswordAnonymousHash(context.config, body)
    const valid = await bcrypt.compare(passwordHash, current.user.passwordHash)
    if (!valid) {
      throw createHttpError(400, 'INVALID_CREDENTIALS', '当前密码错误')
    }
  }
  else if (current.user.passwordHash) {
    throw createHttpError(400, 'INVALID_REQUEST', '注销账号需要先输入当前密码')
  }

  const deletedEmail = `deleted+${current.user.id}@deleted.goodjob.guide`
  const deletedUsername = `deleted${current.user.id}`
  await purgeAuthCenterUserDataByUserId(context.db, current.user.id.toString())
  await softDeleteAuthUser(context.db, {
    email: deletedEmail,
    nickname: '已注销用户',
    userId: current.user.id,
    username: deletedUsername,
  })

  await createAuditLog(context.db, {
    action: 'auth.account.delete',
    actorUserId: current.user.id.toString(),
    changes: {
      deletedEmail,
      deletedUsername,
    },
    entityId: current.user.id.toString(),
    entityType: 'user',
  })

  await clearSession({
    config: context.config,
    redis: context.redis,
    request: context.request,
    response: context.response,
  })

  return {
    success: true,
  }
}

export async function handleUpdateProfile(context: AuthServiceContext, body: ProfileUpdateBody) {
  const current = await getCurrentAuthUser(context, true)
  await updateAuthCenterProfileByUserId(context.db, {
    avatarUrl: body.avatarUrl,
    bio: body.bio,
    displayName: body.displayName,
    socialLinks: body.socialLinks,
    userId: current.user.id.toString(),
  })
  await syncSessionUser(context, current.user.id.toString())

  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleUpdatePrivacy(context: AuthServiceContext, body: PrivacyUpdateBody) {
  const current = await getCurrentAuthUser(context, true)
  await updateAuthCenterPrivacyByUserId(context.db, {
    privacy: body,
    userId: current.user.id.toString(),
  })

  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleUpdatePreferences(context: AuthServiceContext, body: PreferenceUpdateBody) {
  const current = await getCurrentAuthUser(context, true)
  await updateAuthCenterPreferencesByUserId(context.db, {
    preferences: body,
    userId: current.user.id.toString(),
  })

  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleUpdateNotifications(context: AuthServiceContext, body: NotificationUpdateBody) {
  const current = await getCurrentAuthUser(context, true)
  await updateAuthCenterNotificationSettingsByUserId(context.db, {
    notifications: body,
    userId: current.user.id.toString(),
  })

  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleSearchUsers(context: AuthServiceContext, keyword: string) {
  const current = await getCurrentAuthUser(context, true)
  return {
    items: await searchUsersForAuthCenter(context.db, {
      keyword,
      userId: current.user.id.toString(),
    }),
  }
}

export async function handleBlockUser(context: AuthServiceContext, body: BlockUserBody) {
  const current = await getCurrentAuthUser(context, true)
  if (body.blockedUserId === current.user.id.toString()) {
    throw createHttpError(400, 'INVALID_REQUEST', '不能屏蔽自己')
  }

  const target = await getAuthUserById(context.db, BigInt(body.blockedUserId))
  if (!target || target.deletedAt || target.isBanned) {
    throw createHttpError(404, 'NOT_FOUND', '目标用户不存在')
  }

  await blockUserByUserId(context.db, {
    blockedUserId: body.blockedUserId,
    userId: current.user.id.toString(),
  })

  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleUnblockUser(context: AuthServiceContext, blockedUserId: string) {
  const current = await getCurrentAuthUser(context, true)
  await unblockUserByUserId(context.db, {
    blockedUserId,
    userId: current.user.id.toString(),
  })
  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleTrackBrowseHistory(context: AuthServiceContext, body: BrowseHistoryTrackBody) {
  const current = await getCurrentAuthUser(context, true)
  await recordBrowseHistory(context.db, {
    path: body.path,
    targetId: body.targetId,
    targetType: body.targetType,
    title: body.title,
    userId: current.user.id.toString(),
    ...(body.metadata ? { metadata: body.metadata } : {}),
  })

  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleClearBrowseHistory(
  context: AuthServiceContext,
  targetType?: BrowseHistoryTrackBody['targetType'],
) {
  const current = await getCurrentAuthUser(context, true)
  await clearBrowseHistoriesByUserId(context.db, {
    ...(targetType ? { targetType } : {}),
    userId: current.user.id.toString(),
  })

  return loadAuthCenterDetails(context, current.user.id.toString())
}

export async function handleMarkAllNotificationsRead(context: AuthServiceContext) {
  const current = await getCurrentAuthUser(context, true)
  await markAllNotificationsReadByUserId(context.db, current.user.id.toString())
  return loadAuthCenterDetails(context, current.user.id.toString())
}
