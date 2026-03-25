<script setup lang="ts">
import type { AuthCenterDetailPayload } from '../utils/auth-api'
import type { AuthLocaleKey } from '../utils/i18n'
import { GjTabs } from '@goodjob/ui'
import { useGjSeo } from '@goodjob/ui/composables/seo'
import AuthSettingsAccountTab from '../components/settings/AuthSettingsAccountTab.vue'
import AuthSettingsNotificationTab from '../components/settings/AuthSettingsNotificationTab.vue'
import AuthSettingsPreferenceTab from '../components/settings/AuthSettingsPreferenceTab.vue'
import AuthSettingsPrivacyTab from '../components/settings/AuthSettingsPrivacyTab.vue'
import AuthSettingsProfileTab from '../components/settings/AuthSettingsProfileTab.vue'
import { useLocale } from '../composables/useLocale'
import { useAuthCenterStore } from '../stores/auth-center'

useGjSeo({
  title: '账号设置 · GoodJob.Guide',
  description: '管理您的 GoodJob.Guide 账号、个人资料、隐私和通知设置。',
  canonicalUrl: 'https://auth.goodjob.guide/settings',
  siteName: 'GoodJob.Guide · 认证中心',
  robots: 'noindex,nofollow',
})

definePageMeta({
  layout: 'default',
  middleware: 'require-auth',
})

const auth = useAuthCenterStore()
const route = useRoute()
const { t } = useLocale()

const oauthMessage = ref('')
const oauthMessageIsError = ref(false)

type SettingsTabKey = 'account' | 'notifications' | 'preferences' | 'privacy' | 'profile'

const tabKeys: { key: SettingsTabKey, labelKey: AuthLocaleKey }[] = [
  { key: 'account', labelKey: 'settings.tabAccount' },
  { key: 'profile', labelKey: 'settings.tabProfile' },
  { key: 'privacy', labelKey: 'settings.tabPrivacy' },
  { key: 'notifications', labelKey: 'settings.tabNotifications' },
  { key: 'preferences', labelKey: 'settings.tabPreferences' },
]

const tabComponentMap: Record<SettingsTabKey, Component> = {
  account: AuthSettingsAccountTab,
  notifications: AuthSettingsNotificationTab,
  preferences: AuthSettingsPreferenceTab,
  privacy: AuthSettingsPrivacyTab,
  profile: AuthSettingsProfileTab,
}

const currentTab = computed<SettingsTabKey>(() => {
  const raw = typeof route.query.tab === 'string' ? route.query.tab : 'account'
  return tabKeys.some(item => item.key === raw) ? raw as SettingsTabKey : 'account'
})

const detail = computed(() => auth.settingsDetail)

const gjTabItems = computed(() => tabKeys.map(item => ({
  value: item.key,
  label: item.key === 'notifications' && (detail.value?.settings.notifications.unreadCount ?? 0) > 0
    ? `${t(item.labelKey)} (${detail.value?.settings.notifications.unreadCount})`
    : t(item.labelKey),
})))
const oauthEnabled = computed(() => auth.bootstrap?.oauthProviders ?? undefined)

function applyUpdatedDetail(nextDetail: AuthCenterDetailPayload) {
  auth.setSettingsDetail(nextDetail)
}

function switchTab(tab: SettingsTabKey) {
  void navigateTo({
    path: '/settings',
    query: { tab },
  })
}

// SSR 阶段无法携带 cookie 调用 API，仅在客户端执行
onMounted(async () => {
  await auth.ensureLoaded()
  await auth.loadSettings()

  // 处理 OAuth 绑定回调的状态参数
  const oauthStatus = typeof route.query.oauthStatus === 'string' ? route.query.oauthStatus : ''
  const oauthError = typeof route.query.oauthError === 'string' ? route.query.oauthError : ''
  const oauthProvider = typeof route.query.oauthProvider === 'string' ? route.query.oauthProvider : ''
  const providerName = oauthProvider === 'google' ? 'Google' : oauthProvider === 'github' ? 'GitHub' : oauthProvider

  if (oauthStatus === 'linked' && providerName) {
    oauthMessage.value = t('settingsAccount.oauthLinked', { provider: providerName })
    oauthMessageIsError.value = false
  }
  else if (oauthError && providerName) {
    oauthMessage.value = t('settingsAccount.oauthLinkFailed', { provider: providerName })
    oauthMessageIsError.value = true
  }

  // 清理 URL 中的 OAuth 参数
  if (oauthStatus || oauthError) {
    void navigateTo({ path: '/settings', query: { tab: route.query.tab } }, { replace: true })
  }
})
</script>

<template>
  <div class="mx-auto max-w-[680px] px-6 py-6">
    <h1 class="text-[18px] font-bold">
      {{ t('settings.title') }}
    </h1>

    <GjTabs
      class="mt-6"
      :model-value="currentTab"
      :tabs="gjTabItems"
      @update:model-value="switchTab($event as SettingsTabKey)"
    />

    <div
      v-if="oauthMessage"
      class="mt-4 rounded-[var(--gj-radius-sm)] border px-4 py-2.5 text-sm"
      :class="oauthMessageIsError
        ? 'border-[var(--gj-danger)] bg-[var(--gj-danger-light)] text-[var(--gj-danger-text)]'
        : 'border-[var(--gj-success)] bg-[var(--gj-success-light)] text-[var(--gj-success-text)]'"
    >
      {{ oauthMessage }}
    </div>

    <div v-if="detail" class="mt-2">
      <component
        :is="tabComponentMap[currentTab]"
        :detail="detail"
        :oauth-enabled="oauthEnabled"
        @updated="applyUpdatedDetail"
      />
    </div>
    <div v-else class="flex flex-col items-center gap-4 py-16">
      <svg class="h-7 w-7 animate-spin text-[var(--gj-primary)]" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 0 1 4 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
    </div>
  </div>
</template>
