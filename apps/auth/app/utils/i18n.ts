import type { SupportedLocale } from '../composables/useLocale'
import { messages as enUS } from './locales/en-US'
import { messages as jaJP } from './locales/ja-JP'
import { messages as zhCN } from './locales/zh-CN'
import { messages as zhHK } from './locales/zh-HK'
import { messages as zhTW } from './locales/zh-TW'

/** All valid translation keys */
export type AuthLocaleKey
  // Page titles
  = | 'title.login' | 'title.register' | 'title.verifyEmail' | 'title.createAccount'
    | 'title.selectInterests' | 'title.recommendedCircles' | 'title.resetPassword'
    | 'title.setNewPassword' | 'title.twoFactor'
  // Login
    | 'login.accountPlaceholder' | 'login.passwordPlaceholder' | 'login.forgotPassword'
    | 'login.firstTime' | 'login.registerLink' | 'login.submitBtn' | 'login.submittingBtn'
    | 'login.oauthGoogle' | 'login.oauthGithub' | 'login.dividerOr'
  // Register
    | 'register.oauthGoogle' | 'register.oauthGithub' | 'register.emailPlaceholder'
    | 'register.hasAccount' | 'register.loginLink' | 'register.continueBtn'
    | 'register.sendingBtn' | 'register.codePlaceholder' | 'register.codeDesc'
    | 'register.noEmail' | 'register.checkSpam' | 'register.resend' | 'register.resendIn'
    | 'register.usernamePlaceholder' | 'register.nicknamePlaceholder' | 'register.passwordPlaceholder'
  // Forgot
    | 'forgot.desc' | 'forgot.accountPlaceholder' | 'forgot.remember' | 'forgot.backToLogin'
    | 'forgot.submitBtn' | 'forgot.sendingBtn' | 'forgot.codeDesc' | 'forgot.codePlaceholder'
    | 'forgot.noEmail' | 'forgot.checkSpam' | 'forgot.resend' | 'forgot.resendIn'
    | 'forgot.newPasswordPlaceholder' | 'forgot.newPasswordDesc' | 'forgot.resetBtn' | 'forgot.resettingBtn'
  // Two-factor
    | 'twoFactor.desc' | 'twoFactor.codePlaceholder' | 'twoFactor.backToLogin'
    | 'twoFactor.submitBtn' | 'twoFactor.submittingBtn' | 'twoFactor.sentMessage' | 'twoFactor.oauthMessage'
    | 'twoFactor.oauthEmailMask'
  // OAuth errors
    | 'oauth.errorGeneric' | 'oauth.errorConflict' | 'oauth.errorEmailRequired' | 'oauth.errorAccountUnavailable'
  // Onboarding
    | 'onboarding.industryTitle' | 'onboarding.regionTitle' | 'onboarding.nextBtn'
    | 'onboarding.skipBtn' | 'onboarding.finishBtn' | 'onboarding.memberCount'
    | 'onboarding.joined' | 'onboarding.joining' | 'onboarding.join' | 'onboarding.loading'
    | 'onboarding.interestsDesc' | 'onboarding.circlesDesc'
    | 'onboarding.stepOf' | 'onboarding.stepInterests' | 'onboarding.stepCircles'
    | 'onboarding.hotCities' | 'onboarding.searchRegionPlaceholder'
  // Terms
    | 'terms.notice' | 'terms.termsLink' | 'terms.and' | 'terms.privacyLink' | 'terms.period'
  // Common
    | 'common.confirm' | 'common.cancel' | 'common.back' | 'common.loading'
    | 'common.requestFailed' | 'common.checkingAuth' | 'common.enterCode' | 'common.cooldownWait' | 'common.passwordResetSuccess'
  // Header / Layout
    | 'header.settingsCenter' | 'header.login' | 'header.goToCommunity' | 'header.subtitle'
    | 'header.themeDark' | 'header.themeLight'
  // Settings
    | 'settings.title' | 'settings.tabAccount' | 'settings.tabProfile'
    | 'settings.tabPrivacy' | 'settings.tabNotifications' | 'settings.tabPreferences'
  // Settings – Profile
    | 'settingsProfile.avatar' | 'settingsProfile.avatarSizeLimit' | 'settingsProfile.uploadAvatar'
    | 'settingsProfile.uploading' | 'settingsProfile.resetDefault' | 'settingsProfile.basicInfo'
    | 'settingsProfile.displayName' | 'settingsProfile.bio' | 'settingsProfile.socialLinks'
    | 'settingsProfile.saving' | 'settingsProfile.saveProfile' | 'settingsProfile.saved'
  // Settings – Account
    | 'settingsAccount.general' | 'settingsAccount.email' | 'settingsAccount.newEmailPlaceholder'
    | 'settingsAccount.currentPassword' | 'settingsAccount.emailCode' | 'settingsAccount.sending'
    | 'settingsAccount.sendCode' | 'settingsAccount.saving' | 'settingsAccount.save'
    | 'settingsAccount.saved' | 'settingsAccount.emailUpdated' | 'settingsAccount.passwordResetDone'
    | 'settingsAccount.codeSent' | 'settingsAccount.oauthUnlinked'
    | 'settingsAccount.oauthLinked' | 'settingsAccount.oauthLinkFailed'
    | 'settingsAccount.username' | 'settingsAccount.usernamePlaceholder'
    | 'settingsAccount.gender' | 'settingsAccount.genderMale' | 'settingsAccount.genderFemale'
    | 'settingsAccount.genderUnspecified' | 'settingsAccount.genderNotSet'
    | 'settingsAccount.oauthSection' | 'settingsAccount.oauthGoogleDesc' | 'settingsAccount.oauthGithubDesc'
    | 'settingsAccount.connect' | 'settingsAccount.disconnect'
    | 'settingsAccount.passwordSection' | 'settingsAccount.resetPasswordByEmail'
    | 'settingsAccount.newPasswordPlaceholder' | 'settingsAccount.resetting' | 'settingsAccount.resetPassword'
    | 'settingsAccount.advanced' | 'settingsAccount.deleteAccount' | 'settingsAccount.deleteAccountDesc'
    | 'settingsAccount.deleting' | 'settingsAccount.confirmDelete'
  // Settings – Notification
    | 'settingsNotification.circleSection' | 'settingsNotification.circleFrequency'
    | 'settingsNotification.circleFreqAll' | 'settingsNotification.circleFreqNewPosts' | 'settingsNotification.circleFreqNone'
    | 'settingsNotification.interactionSection'
    | 'settingsNotification.postComment' | 'settingsNotification.postLike' | 'settingsNotification.postFavorite'
    | 'settingsNotification.commentReply' | 'settingsNotification.commentLike' | 'settingsNotification.commentFavorite'
    | 'settingsNotification.newFollower' | 'settingsNotification.systemAnnouncement' | 'settingsNotification.workAnniversary'
    | 'settingsNotification.saving' | 'settingsNotification.saveBtn' | 'settingsNotification.saved'
  // Settings – Privacy
    | 'settingsPrivacy.activitySection' | 'settingsPrivacy.saving' | 'settingsPrivacy.saveBtn'
    | 'settingsPrivacy.saved' | 'settingsPrivacy.visibilityPublic' | 'settingsPrivacy.visibilityFollowers'
    | 'settingsPrivacy.visibilityPrivate'
    | 'settingsPrivacy.postComments' | 'settingsPrivacy.postLikes' | 'settingsPrivacy.postFavorites'
    | 'settingsPrivacy.commentReplies' | 'settingsPrivacy.commentLikes' | 'settingsPrivacy.commentFavorites'
    | 'settingsPrivacy.followCompanies' | 'settingsPrivacy.followCircles' | 'settingsPrivacy.followUsers'
    | 'settingsPrivacy.followers' | 'settingsPrivacy.following'
    | 'settingsPrivacy.blockSection' | 'settingsPrivacy.blockAccounts' | 'settingsPrivacy.blockedCount'
    | 'settingsPrivacy.searchPlaceholder' | 'settingsPrivacy.search'
    | 'settingsPrivacy.block' | 'settingsPrivacy.unblock' | 'settingsPrivacy.blockedList'
    | 'settingsPrivacy.viewPrivacyPolicy'
  // Settings – Preference
    | 'settingsPreference.displaySection' | 'settingsPreference.displayLanguage'
    | 'settingsPreference.themeMode' | 'settingsPreference.themeSystem'
    | 'settingsPreference.themeLight' | 'settingsPreference.themeDark'
    | 'settingsPreference.behaviorSection' | 'settingsPreference.openInNewTab'
    | 'settingsPreference.openInNewTabDesc'
    | 'settingsPreference.saving' | 'settingsPreference.saveBtn' | 'settingsPreference.saved'
  // Footer
    | 'footer.communityRules' | 'footer.privacy' | 'footer.terms'
    | 'footer.appeal' | 'footer.policyCenter' | 'footer.copyright'

export type AuthLocaleMessages = Record<AuthLocaleKey, string>

const localeMap: Record<SupportedLocale, AuthLocaleMessages> = {
  'en-US': enUS,
  'ja-JP': jaJP,
  'zh-CN': zhCN,
  'zh-HK': zhHK,
  'zh-TW': zhTW,
}

/**
 * Get translation for a key, with optional interpolation.
 * Interpolation uses `{key}` placeholders, e.g. `t('forgot.codeDesc', { email: 'a@b.com' })`
 */
export function getTranslation(
  locale: SupportedLocale,
  key: AuthLocaleKey,
  params?: Record<string, string | number>,
): string {
  const messages = localeMap[locale] ?? localeMap['zh-CN']
  let text = messages[key] ?? localeMap['zh-CN'][key] ?? key
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(new RegExp(`\\{${k}\\}`, 'gu'), String(v))
    }
  }
  return text
}
