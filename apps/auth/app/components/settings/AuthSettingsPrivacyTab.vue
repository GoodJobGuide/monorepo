<script setup lang="ts">
import type { AuthCenterDetailPayload, AuthCenterVisibility } from '../../utils/auth-api'
import { useLocale } from '../../composables/useLocale'
import { useAuthCenterStore } from '../../stores/auth-center'
import { blockUser, searchUsers, unblockUser, updatePrivacy } from '../../utils/auth-api'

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
const expanded = ref('')
const searchKeyword = ref('')
const searchResults = ref<Array<{
  avatarUrl: string | null
  id: string
  isBlocked: boolean
  nickname: string
  username: string
}>>([])

const form = reactive({
  activityVisibility: { ...props.detail.settings.privacy.activityVisibility },
})

watch(() => props.detail, (detail) => {
  form.activityVisibility = { ...detail.settings.privacy.activityVisibility }
}, { deep: true })

const visibilityOptions = computed(() => [
  { label: t('settingsPrivacy.visibilityPublic'), value: 'public' },
  { label: t('settingsPrivacy.visibilityFollowers'), value: 'followers' },
  { label: t('settingsPrivacy.visibilityPrivate'), value: 'private' },
])

const visibilityRows = computed<Array<{ key: keyof typeof form.activityVisibility, label: string }>>(() => [
  { key: 'postComments', label: t('settingsPrivacy.postComments') },
  { key: 'postLikes', label: t('settingsPrivacy.postLikes') },
  { key: 'postFavorites', label: t('settingsPrivacy.postFavorites') },
  { key: 'commentReplies', label: t('settingsPrivacy.commentReplies') },
  { key: 'commentLikes', label: t('settingsPrivacy.commentLikes') },
  { key: 'commentFavorites', label: t('settingsPrivacy.commentFavorites') },
  { key: 'followCompanies', label: t('settingsPrivacy.followCompanies') },
  { key: 'followCircles', label: t('settingsPrivacy.followCircles') },
  { key: 'followUsers', label: t('settingsPrivacy.followUsers') },
  { key: 'followers', label: t('settingsPrivacy.followers') },
  { key: 'following', label: t('settingsPrivacy.following') },
])

function toggleExpand(key: string) {
  expanded.value = expanded.value === key ? '' : key
}

async function savePrivacySettings() {
  saving.value = 'privacy'
  message.value = ''
  try {
    emit('updated', await updatePrivacy(runtimeConfig.public.gatewayApiBase, {
      activityVisibility: { ...form.activityVisibility },
      profileVisible: true,
    }))
    message.value = t('settingsPrivacy.saved')
  }
  catch (error) {
    message.value = auth.normalizeAuthError(error)
  }
  finally {
    saving.value = ''
  }
}

async function runUserSearch() {
  saving.value = 'search'
  message.value = ''
  try {
    const response = await searchUsers(runtimeConfig.public.gatewayApiBase, searchKeyword.value)
    searchResults.value = response.items
  }
  catch (error) {
    message.value = auth.normalizeAuthError(error)
  }
  finally {
    saving.value = ''
  }
}

async function toggleBlock(userId: string, isBlocked: boolean) {
  saving.value = `block-${userId}`
  message.value = ''
  try {
    const detail = isBlocked
      ? await unblockUser(runtimeConfig.public.gatewayApiBase, userId)
      : await blockUser(runtimeConfig.public.gatewayApiBase, userId)
    emit('updated', detail)
    searchResults.value = searchResults.value.map(item => item.id === userId ? { ...item, isBlocked: !isBlocked } : item)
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

    <!-- 活动可见性 -->
    <h3 class="pb-1 pt-6 text-[13px] font-semibold text-[var(--gj-muted)]">
      {{ t('settingsPrivacy.activitySection') }}
    </h3>
    <div class="settings-group">
      <div
        v-for="item in visibilityRows"
        :key="item.key"
        class="settings-row"
      >
        <span>{{ item.label }}</span>
        <GjSelect
          :model-value="form.activityVisibility[item.key]"
          :options="visibilityOptions"
          variant="pill"
          size="sm"
          @update:model-value="form.activityVisibility[item.key] = $event as AuthCenterVisibility"
        />
      </div>
    </div>

    <div class="py-4">
      <button type="button" class="rounded-[var(--gj-radius-md)] bg-[var(--gj-primary)] px-5 py-2 text-[13px] font-medium text-white hover:bg-[var(--gj-primary-dark)]" :disabled="saving === 'privacy'" @click="savePrivacySettings">
        {{ saving === 'privacy' ? t('settingsPrivacy.saving') : t('settingsPrivacy.saveBtn') }}
      </button>
    </div>

    <!-- 屏蔽管理 -->
    <h3 class="pb-1 pt-4 text-[13px] font-semibold text-[var(--gj-muted)]">
      {{ t('settingsPrivacy.blockSection') }}
    </h3>
    <div class="settings-group">
      <button type="button" class="settings-row" @click="toggleExpand('blocks')">
        <div>
          <div class="font-medium">
            {{ t('settingsPrivacy.blockAccounts') }}
          </div>
          <div class="mt-0.5 text-xs text-[var(--gj-muted)]">
            {{ t('settingsPrivacy.blockedCount', { count: detail.blockedUsers.length }) }}
          </div>
        </div>
        <svg class="h-4 w-4 shrink-0 text-[var(--gj-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z" clip-rule="evenodd" /></svg>
      </button>
      <div v-if="expanded === 'blocks'" class="settings-row-expand">
        <div class="space-y-3">
          <div class="flex gap-3">
            <input v-model="searchKeyword" class="settings-input flex-1" :placeholder="t('settingsPrivacy.searchPlaceholder')">
            <button type="button" class="shrink-0 rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-3 py-1.5 text-[12px] hover:bg-[var(--gj-hover)]" :disabled="saving === 'search'" @click="runUserSearch">
              {{ t('settingsPrivacy.search') }}
            </button>
          </div>
          <div v-for="item in searchResults" :key="item.id" class="flex items-center justify-between rounded-[var(--gj-radius-sm)] bg-[var(--gj-elevated)] px-4 py-3">
            <div>
              <div class="text-sm font-medium">
                {{ item.nickname }}
              </div>
              <div class="text-xs text-[var(--gj-muted)]">
                @{{ item.username }}
              </div>
            </div>
            <button type="button" class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-3 py-1.5 text-[12px] hover:bg-[var(--gj-hover)]" :disabled="saving === `block-${item.id}`" @click="toggleBlock(item.id, item.isBlocked)">
              {{ item.isBlocked ? t('settingsPrivacy.unblock') : t('settingsPrivacy.block') }}
            </button>
          </div>
          <div v-if="detail.blockedUsers.length" class="mt-2 space-y-2">
            <div class="text-xs font-medium text-[var(--gj-muted)]">
              {{ t('settingsPrivacy.blockedList') }}
            </div>
            <div v-for="item in detail.blockedUsers" :key="item.id" class="flex items-center justify-between rounded-[var(--gj-radius-sm)] bg-[var(--gj-elevated)] px-4 py-3">
              <div>
                <div class="text-sm font-medium">
                  {{ item.nickname }}
                </div>
                <div class="text-xs text-[var(--gj-muted)]">
                  @{{ item.username }}
                </div>
              </div>
              <button type="button" class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-3 py-1.5 text-[12px] hover:bg-[var(--gj-hover)]" @click="toggleBlock(item.id, true)">
                {{ t('settingsPrivacy.unblock') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-6 text-sm">
      <a :href="`${runtimeConfig.public.policyBase}/privacy`" target="_blank" class="text-[var(--gj-primary)] hover:underline">{{ t('settingsPrivacy.viewPrivacyPolicy') }}</a>
    </div>
  </div>
</template>
