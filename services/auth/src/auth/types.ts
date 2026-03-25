import type {
  AuthCenterGender,
  AuthCenterNotificationSettings,
  AuthCenterOAuthProvider,
  AuthCenterPrivacySettings,
  AuthCenterSettingsPayload,
  AuthCenterSocialLinks,
  AuthCenterThemeMode,
  BlockedUserRecord,
  BrowseHistoryItem,
  OAuthAccountRecord,
} from '@goodjob/db'

import type { EmailCodePurpose } from './challenges'

export interface SessionUserPayload {
  avatarUrl: string | null
  email: string
  id: string
  nickname: string
  username: string
}

export interface SessionPayload {
  createdAt: string
  expiresAt: string
  user: SessionUserPayload
}

export interface PasswordInput {
  password?: string
  passwordAnonymousHash?: string
}

export interface LoginBody extends PasswordInput {
  account: string
}

export interface RegisterBody extends PasswordInput {
  email: string
  nickname?: string
  verificationCode: string
  verificationTicketId: string
  username: string
}

export interface ForgotPasswordBody extends PasswordInput {
  account: string
  verificationCode: string
  verificationTicketId: string
}

export interface TwoFactorLoginBody {
  code: string
  ticketId: string
}

export interface SendCodeBody {
  account?: string
  email?: string
  purpose: EmailCodePurpose
}

export interface SendCodeResponse {
  emailMasked: string
  expiresAt: string
  purpose: EmailCodePurpose
  ticketId: string
}

export interface AuthSuccessPayload {
  anonymousToken: {
    anonymousId: string
    expiresAt: string
    identityId: string
    token: string
  } | null
  requiresTwoFactor: false
  session: {
    createdAt: string
    expiresAt: string
  }
  user: SessionUserPayload
}

export interface TwoFactorRequiredPayload {
  emailMasked: string
  expiresAt: string
  requiresTwoFactor: true
  ticketId: string
}

export type LoginResult = AuthSuccessPayload | TwoFactorRequiredPayload

export interface AccountUpdateBody {
  gender: AuthCenterGender
  username: string
}

export interface ChangeEmailBody {
  email: string
  password?: string
  passwordAnonymousHash?: string
  verificationCode: string
  verificationTicketId: string
}

export interface ChangePasswordBody extends PasswordInput {
  currentPassword?: string
  currentPasswordAnonymousHash?: string
}

export interface ResetPasswordBody extends PasswordInput {
  verificationCode: string
  verificationTicketId: string
}

export interface DeleteAccountBody extends PasswordInput {
  verificationCode: string
  verificationTicketId: string
}

export interface TwoFactorToggleBody {
  enabled: boolean
  verificationCode: string
  verificationTicketId: string
}

export interface ProfileUpdateBody {
  avatarUrl: string | null
  bio: string | null
  displayName: string
  socialLinks: AuthCenterSocialLinks
}

export interface PreferenceUpdateBody {
  displayLanguage: string
  openPostInNewTab: boolean
  themeMode: AuthCenterThemeMode
}

export interface NotificationUpdateBody extends Omit<AuthCenterNotificationSettings, 'unreadCount'> {}

export interface PrivacyUpdateBody extends Omit<AuthCenterPrivacySettings, 'blockedCount'> {}

export interface BrowseHistoryTrackBody {
  metadata?: Record<string, unknown>
  path: string
  targetId: string
  targetType: 'post' | 'board' | 'circle' | 'company'
  title: string
}

export interface BlockUserBody {
  blockedUserId: string
}

export interface OAuthCallbackPayload {
  provider: AuthCenterOAuthProvider
  redirectTo: string
  responseType: 'login' | 'link'
  session?: {
    anonymousToken: AuthSuccessPayload['anonymousToken']
    session: AuthSuccessPayload['session']
    user: SessionUserPayload
  }
  twoFactor?: {
    emailMasked: string
    expiresAt: string
    ticketId: string
  }
}

export interface AuthCenterBootstrapPayload {
  oauthProviders: Record<AuthCenterOAuthProvider, boolean>
  passwordPolicy: {
    maxLength: number
    minLength: number
  }
}

export interface AuthCenterDetailPayload {
  blockedUsers: BlockedUserRecord[]
  histories: BrowseHistoryItem[]
  linkedOAuthAccounts: OAuthAccountRecord[]
  notifications: Array<{
    body: string | null
    createdAt: string
    id: string
    isRead: boolean
    metadata: Record<string, unknown> | null
    title: string
    type: string
  }>
  settings: AuthCenterSettingsPayload
}
