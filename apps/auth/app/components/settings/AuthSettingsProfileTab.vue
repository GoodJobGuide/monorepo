<script setup lang="ts">
import type { AuthCenterDetailPayload } from '../../utils/auth-api'
import { useLocale } from '../../composables/useLocale'
import { useAuthCenterStore } from '../../stores/auth-center'
import { updateProfile } from '../../utils/auth-api'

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
const uploading = ref(false)
const message = ref('')

const form = reactive({
  avatarUrl: props.detail.settings.profile.avatarUrl,
  bio: props.detail.settings.profile.bio ?? '',
  displayName: props.detail.settings.profile.displayName,
  socialLinks: {
    reddit: props.detail.settings.profile.socialLinks.reddit ?? '',
    twitter: props.detail.settings.profile.socialLinks.twitter ?? '',
    xiaohongshu: props.detail.settings.profile.socialLinks.xiaohongshu ?? '',
    youtube: props.detail.settings.profile.socialLinks.youtube ?? '',
  },
})

watch(() => props.detail, (detail) => {
  form.avatarUrl = detail.settings.profile.avatarUrl
  form.bio = detail.settings.profile.bio ?? ''
  form.displayName = detail.settings.profile.displayName
  form.socialLinks.reddit = detail.settings.profile.socialLinks.reddit ?? ''
  form.socialLinks.twitter = detail.settings.profile.socialLinks.twitter ?? ''
  form.socialLinks.xiaohongshu = detail.settings.profile.socialLinks.xiaohongshu ?? ''
  form.socialLinks.youtube = detail.settings.profile.socialLinks.youtube ?? ''
}, { deep: true })

const initials = computed(() =>
  (form.displayName || props.detail.settings.account.username).slice(0, 1).toUpperCase(),
)

async function onAvatarFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) {
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    message.value = t('settingsProfile.avatarSizeLimit')
    return
  }

  uploading.value = true
  message.value = ''

  try {
    const formData = new FormData()
    formData.append('files', file)
    const response = await $fetch<{ data: { files: { url: string }[] } }>('/oss/api/v1/upload', {
      baseURL: runtimeConfig.public.gatewayApiBase,
      body: formData,
      credentials: 'include',
      method: 'POST',
      timeout: 30000,
    })
    const uploaded = response.data.files[0]
    if (uploaded) {
      form.avatarUrl = uploaded.url
    }
  }
  catch (error) {
    message.value = auth.normalizeAuthError(error)
  }
  finally {
    uploading.value = false
  }
}

async function saveProfileSettings() {
  saving.value = true
  message.value = ''
  try {
    emit('updated', await updateProfile(runtimeConfig.public.gatewayApiBase, {
      avatarUrl: form.avatarUrl || null,
      bio: form.bio || null,
      displayName: form.displayName,
      socialLinks: {
        reddit: form.socialLinks.reddit || null,
        twitter: form.socialLinks.twitter || null,
        xiaohongshu: form.socialLinks.xiaohongshu || null,
        youtube: form.socialLinks.youtube || null,
      },
    }))
    message.value = t('settingsProfile.saved')
  }
  catch (error) {
    message.value = auth.normalizeAuthError(error)
  }
  finally {
    saving.value = false
  }
}

function useDefaultAvatar() {
  form.avatarUrl = null
}
</script>

<template>
  <div>
    <p v-if="message" class="mt-4 rounded-[var(--gj-radius-sm)] bg-[var(--gj-elevated)] px-4 py-3 text-sm">
      {{ message }}
    </p>

    <!-- 头像 -->
    <h3 class="pb-1 pt-6 text-[13px] font-semibold text-[var(--gj-muted)]">
      {{ t('settingsProfile.avatar') }}
    </h3>
    <div class="settings-group">
      <div class="flex items-center gap-5 px-4 py-4">
        <div class="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--gj-primary)]">
          <img v-if="form.avatarUrl" :src="form.avatarUrl" alt="avatar" class="h-full w-full object-cover">
          <span v-else class="text-xl font-bold text-white">{{ initials }}</span>
        </div>
        <div class="flex items-center gap-4">
          <label class="cursor-pointer rounded-[var(--gj-radius-sm)] bg-[var(--gj-elevated)] px-3 py-1.5 text-[12px] transition-colors hover:bg-[var(--gj-hover)]">
            <input type="file" class="hidden" accept="image/png,image/jpeg,image/webp" :disabled="uploading" @change="onAvatarFileChange">
            {{ uploading ? t('settingsProfile.uploading') : t('settingsProfile.uploadAvatar') }}
          </label>
          <button v-if="form.avatarUrl" type="button" class="text-sm text-[var(--gj-muted)] hover:text-[var(--gj-text)]" @click="useDefaultAvatar">
            {{ t('settingsProfile.resetDefault') }}
          </button>
        </div>
      </div>
    </div>

    <!-- 基本信息 -->
    <h3 class="pb-1 pt-8 text-[13px] font-semibold text-[var(--gj-muted)]">
      {{ t('settingsProfile.basicInfo') }}
    </h3>
    <div class="settings-group">
      <div class="space-y-4 px-4 py-4">
        <div>
          <label class="text-[13px] font-semibold text-[var(--gj-text)]">{{ t('settingsProfile.displayName') }}</label>
          <input v-model="form.displayName" class="settings-input mt-1.5" minlength="2" maxlength="20">
        </div>
        <div>
          <label class="text-[13px] font-semibold text-[var(--gj-text)]">{{ t('settingsProfile.bio') }}</label>
          <textarea v-model="form.bio" class="settings-input mt-1.5 min-h-[80px] py-3" />
        </div>
      </div>
    </div>

    <!-- 社交链接 -->
    <h3 class="pb-1 pt-8 text-[13px] font-semibold text-[var(--gj-muted)]">
      {{ t('settingsProfile.socialLinks') }}
    </h3>
    <div class="settings-group">
      <div class="grid grid-cols-2 gap-3 px-4 py-4">
        <div>
          <label class="mb-1 block text-[12px] text-[var(--gj-muted)]"><i class="fa-brands fa-xiaohongshu mr-1 w-3.5" />小红书</label>
          <input v-model="form.socialLinks.xiaohongshu" class="settings-input" type="url" placeholder="https://www.xshlink.com/user/..." style="padding:8px 12px;font-size:13px">
        </div>
        <div>
          <label class="mb-1 block text-[12px] text-[var(--gj-muted)]"><i class="fa-brands fa-twitter mr-1 w-3.5" />Twitter / X</label>
          <input v-model="form.socialLinks.twitter" class="settings-input" type="url" placeholder="https://x.com/username" style="padding:8px 12px;font-size:13px">
        </div>
        <div>
          <label class="mb-1 block text-[12px] text-[var(--gj-muted)]"><i class="fa-brands fa-reddit mr-1 w-3.5" />Reddit</label>
          <input v-model="form.socialLinks.reddit" class="settings-input" type="url" placeholder="https://www.reddit.com/user/username" style="padding:8px 12px;font-size:13px">
        </div>
        <div>
          <label class="mb-1 block text-[12px] text-[var(--gj-muted)]"><i class="fa-brands fa-youtube mr-1 w-3.5" />YouTube</label>
          <input v-model="form.socialLinks.youtube" class="settings-input" type="url" placeholder="https://www.youtube.com/@channel" style="padding:8px 12px;font-size:13px">
        </div>
      </div>
    </div>

    <div class="py-6">
      <button type="button" class="rounded-[var(--gj-radius-md)] bg-[var(--gj-primary)] px-5 py-2 text-[13px] font-medium text-white hover:bg-[var(--gj-primary-dark)]" :disabled="saving" @click="saveProfileSettings">
        {{ saving ? t('settingsProfile.saving') : t('settingsProfile.saveProfile') }}
      </button>
    </div>
  </div>
</template>
