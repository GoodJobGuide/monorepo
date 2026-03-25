<script setup lang="ts">
import type { AuthCenterDetailPayload, AuthCenterThemeMode } from '../../utils/auth-api'
import { useLocale } from '../../composables/useLocale'
import { useAuthCenterStore } from '../../stores/auth-center'
import { updatePreferences } from '../../utils/auth-api'

const props = defineProps<{
  detail: AuthCenterDetailPayload
}>()

const emit = defineEmits<{
  updated: [detail: AuthCenterDetailPayload]
}>()

const auth = useAuthCenterStore()
const runtimeConfig = useRuntimeConfig()
const { t } = useLocale()

const saving = ref(false)
const message = ref('')

const form = reactive({
  displayLanguage: props.detail.settings.preferences.displayLanguage,
  openPostInNewTab: props.detail.settings.preferences.openPostInNewTab,
  themeMode: props.detail.settings.preferences.themeMode as AuthCenterThemeMode,
})

watch(() => props.detail, (detail) => {
  form.displayLanguage = detail.settings.preferences.displayLanguage
  form.openPostInNewTab = detail.settings.preferences.openPostInNewTab
  form.themeMode = detail.settings.preferences.themeMode
}, { deep: true })

const languageOptions = [
  { label: '简体中文', value: 'zh-CN' },
  { label: '繁體中文（香港）', value: 'zh-HK' },
  { label: '繁體中文（台灣）', value: 'zh-TW' },
  { label: '日本語', value: 'ja-JP' },
  { label: 'English', value: 'en-US' },
]

const themeOptions = computed<Array<{ label: string, value: AuthCenterThemeMode }>>(() => [
  { label: t('settingsPreference.themeLight'), value: 'light' },
  { label: t('settingsPreference.themeDark'), value: 'dark' },
])

async function savePreferenceSettings() {
  saving.value = true
  message.value = ''
  try {
    emit('updated', await updatePreferences(runtimeConfig.public.gatewayApiBase, {
      displayLanguage: form.displayLanguage,
      openPostInNewTab: form.openPostInNewTab,
      themeMode: form.themeMode,
    }))
    message.value = t('settingsPreference.saved')
  }
  catch (error) {
    message.value = auth.normalizeAuthError(error)
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <p v-if="message" class="mt-4 rounded-[var(--gj-radius-sm)] bg-[var(--gj-elevated)] px-4 py-3 text-sm">
      {{ message }}
    </p>

    <!-- 显示 -->
    <h3 class="pb-1 pt-6 text-[13px] font-semibold text-[var(--gj-muted)]">
      {{ t('settingsPreference.displaySection') }}
    </h3>
    <div class="settings-group">
      <div class="settings-row">
        <span>{{ t('settingsPreference.displayLanguage') }}</span>
        <GjSelect
          v-model="form.displayLanguage"
          :options="languageOptions"
          size="sm"
        />
      </div>

      <div class="settings-row">
        <span>{{ t('settingsPreference.themeMode') }}</span>
        <GjSelect
          :model-value="form.themeMode"
          :options="themeOptions"
          size="sm"
          @update:model-value="form.themeMode = $event as AuthCenterThemeMode"
        />
      </div>
    </div>

    <!-- 行为 -->
    <h3 class="pb-1 pt-8 text-[13px] font-semibold text-[var(--gj-muted)]">
      {{ t('settingsPreference.behaviorSection') }}
    </h3>
    <div class="settings-group">
      <div class="settings-row">
        <div>
          <div class="font-medium">
            {{ t('settingsPreference.openInNewTab') }}
          </div>
          <div class="mt-0.5 text-xs text-[var(--gj-muted)]">
            {{ t('settingsPreference.openInNewTabDesc') }}
          </div>
        </div>
        <button
          type="button"
          class="settings-toggle"
          role="switch"
          :aria-checked="form.openPostInNewTab"
          :data-checked="form.openPostInNewTab"
          @click="form.openPostInNewTab = !form.openPostInNewTab"
        />
      </div>
    </div>

    <div class="py-6">
      <button type="button" class="rounded-[var(--gj-radius-md)] bg-[var(--gj-primary)] px-5 py-2 text-[13px] font-medium text-white hover:bg-[var(--gj-primary-dark)]" :disabled="saving" @click="savePreferenceSettings">
        {{ saving ? t('settingsPreference.saving') : t('settingsPreference.saveBtn') }}
      </button>
    </div>
  </div>
</template>
