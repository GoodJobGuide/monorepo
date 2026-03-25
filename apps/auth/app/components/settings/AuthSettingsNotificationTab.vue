<script setup lang="ts">
import type { AuthCenterCircleNotificationFrequency, AuthCenterDetailPayload } from '../../utils/auth-api'
import { useLocale } from '../../composables/useLocale'
import { useAuthCenterStore } from '../../stores/auth-center'
import { updateNotificationSettings } from '../../utils/auth-api'

const props = defineProps<{
  detail: AuthCenterDetailPayload
}>()

const emit = defineEmits<{
  updated: [detail: AuthCenterDetailPayload]
}>()

const auth = useAuthCenterStore()
const runtimeConfig = useRuntimeConfig()
const { t } = useLocale()

const saving = ref('')
const message = ref('')

const form = reactive({
  circleNotificationFrequency: props.detail.settings.notifications.circleNotificationFrequency as AuthCenterCircleNotificationFrequency,
  commentFavorite: props.detail.settings.notifications.commentFavorite,
  commentLike: props.detail.settings.notifications.commentLike,
  commentReply: props.detail.settings.notifications.commentReply,
  newFollower: props.detail.settings.notifications.newFollower,
  postComment: props.detail.settings.notifications.postComment,
  postFavorite: props.detail.settings.notifications.postFavorite,
  postLike: props.detail.settings.notifications.postLike,
  systemAnnouncement: props.detail.settings.notifications.systemAnnouncement,
  workAnniversary: props.detail.settings.notifications.workAnniversary,
})

watch(() => props.detail, (detail) => {
  form.circleNotificationFrequency = detail.settings.notifications.circleNotificationFrequency
  form.commentFavorite = detail.settings.notifications.commentFavorite
  form.commentLike = detail.settings.notifications.commentLike
  form.commentReply = detail.settings.notifications.commentReply
  form.newFollower = detail.settings.notifications.newFollower
  form.postComment = detail.settings.notifications.postComment
  form.postFavorite = detail.settings.notifications.postFavorite
  form.postLike = detail.settings.notifications.postLike
  form.systemAnnouncement = detail.settings.notifications.systemAnnouncement
  form.workAnniversary = detail.settings.notifications.workAnniversary
}, { deep: true })

const toggleItems = computed<Array<{ key: keyof typeof form, label: string }>>(() => [
  { key: 'postComment', label: t('settingsNotification.postComment') },
  { key: 'postLike', label: t('settingsNotification.postLike') },
  { key: 'postFavorite', label: t('settingsNotification.postFavorite') },
  { key: 'commentReply', label: t('settingsNotification.commentReply') },
  { key: 'commentLike', label: t('settingsNotification.commentLike') },
  { key: 'commentFavorite', label: t('settingsNotification.commentFavorite') },
  { key: 'newFollower', label: t('settingsNotification.newFollower') },
  { key: 'systemAnnouncement', label: t('settingsNotification.systemAnnouncement') },
  { key: 'workAnniversary', label: t('settingsNotification.workAnniversary') },
])

const circleFrequencyOptions = computed<Array<{ label: string, value: AuthCenterCircleNotificationFrequency }>>(() => [
  { label: t('settingsNotification.circleFreqAll'), value: 'all' },
  { label: t('settingsNotification.circleFreqNewPosts'), value: 'new_posts' },
  { label: t('settingsNotification.circleFreqNone'), value: 'none' },
])

async function saveNotificationSettings() {
  saving.value = 'save'
  message.value = ''
  try {
    emit('updated', await updateNotificationSettings(runtimeConfig.public.gatewayApiBase, { ...form }))
    message.value = t('settingsNotification.saved')
  }
  catch (error) {
    message.value = auth.normalizeAuthError(error)
  }
  finally {
    saving.value = ''
  }
}
</script>

<template>
  <div>
    <p v-if="message" class="mt-4 rounded-[var(--gj-radius-sm)] bg-[var(--gj-elevated)] px-4 py-3 text-sm">
      {{ message }}
    </p>

    <!-- 圈子通知 -->
    <h3 class="pb-1 pt-6 text-[13px] font-semibold text-[var(--gj-muted)]">
      {{ t('settingsNotification.circleSection') }}
    </h3>
    <div class="settings-group">
      <div class="settings-row">
        <span>{{ t('settingsNotification.circleFrequency') }}</span>
        <GjSelect
          :model-value="form.circleNotificationFrequency"
          :options="circleFrequencyOptions"
          size="sm"
          @update:model-value="form.circleNotificationFrequency = $event as AuthCenterCircleNotificationFrequency"
        />
      </div>
    </div>

    <!-- 互动通知 -->
    <h3 class="pb-1 pt-8 text-[13px] font-semibold text-[var(--gj-muted)]">
      {{ t('settingsNotification.interactionSection') }}
    </h3>
    <div class="settings-group">
      <div
        v-for="item in toggleItems"
        :key="item.key"
        class="settings-row"
      >
        <span>{{ item.label }}</span>
        <button
          type="button"
          class="settings-toggle"
          role="switch"
          :aria-checked="!!form[item.key]"
          :data-checked="!!form[item.key]"
          @click="(form[item.key] as boolean) = !form[item.key]"
        />
      </div>
    </div>

    <div class="py-6">
      <button type="button" class="rounded-[var(--gj-radius-md)] bg-[var(--gj-primary)] px-5 py-2 text-[13px] font-medium text-white hover:bg-[var(--gj-primary-dark)]" :disabled="saving === 'save'" @click="saveNotificationSettings">
        {{ saving === 'save' ? t('settingsNotification.saving') : t('settingsNotification.saveBtn') }}
      </button>
    </div>
  </div>
</template>
