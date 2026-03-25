<script setup lang="ts">
import { useTracker } from '@goodjob/tracker/composable'
import { createCommunityComment, uploadFiles } from '../utils/community-api'

const props = defineProps<{
  postId: string
  parentCommentId?: string
  placeholder?: string
  boardSlug?: string
  speakingMode?: 'anonymous' | 'public'
}>()

const emit = defineEmits<{
  submitted: [comment: Record<string, unknown>]
}>()

const runtimeConfig = useRuntimeConfig()
const auth = useCommunityAuth()
const { t } = useCommunityI18n()
const { track } = useTracker()

const content = ref('')
const isSubmitting = ref(false)
const errorMessage = ref('')
const imageUrls = ref<string[]>([])
const isUploading = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

const canSubmit = computed(() => (content.value.trim().length > 0 || imageUrls.value.length > 0) && !isSubmitting.value && !isUploading.value)

function openFilePicker() {
  fileInputRef.value?.click()
}

async function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const files = [...(input.files ?? [])]
  input.value = ''

  if (files.length === 0)
    return

  const imageFiles = files.filter(f => f.type.startsWith('image/'))
  if (imageFiles.length === 0) {
    errorMessage.value = t('commentForm.imageOnly')
    return
  }

  if (imageUrls.value.length + imageFiles.length > 9) {
    errorMessage.value = t('commentForm.imageMax')
    return
  }

  isUploading.value = true
  errorMessage.value = ''

  try {
    const uploaded = await uploadFiles(runtimeConfig.public.gatewayApiBase, imageFiles)
    for (const file of uploaded) {
      imageUrls.value.push(file.url)
    }
  }
  catch {
    errorMessage.value = t('commentForm.imageUploadFailed')
  }
  finally {
    isUploading.value = false
  }
}

function removeImage(index: number) {
  imageUrls.value.splice(index, 1)
}

async function handleSubmit() {
  if (!canSubmit.value)
    return
  isSubmitting.value = true
  errorMessage.value = ''

  try {
    const textContent = content.value.trim()
    const imageTags = imageUrls.value.map(url => `[img:${url}]`).join('\n')
    const finalContent = [textContent, imageTags].filter(Boolean).join('\n')

    const isAnonymous = props.speakingMode === 'anonymous'

    const comment = await createCommunityComment(runtimeConfig.public.gatewayApiBase, props.postId, {
      content: finalContent,
      parentCommentId: props.parentCommentId,
      speakingMode: isAnonymous ? 'anonymous' : 'public',
      anonymousIdentityId: isAnonymous ? auth.anonymousToken.value?.identityId : undefined,
    }, isAnonymous ? auth.anonymousToken.value?.token : undefined)
    track('comment_create', { postId: props.postId }, 'content')
    content.value = ''
    imageUrls.value = []
    emit('submitted', comment)
  }
  catch (err: unknown) {
    const error = err as { data?: { message?: string } }
    errorMessage.value = error?.data?.message ?? t('commentForm.commentFailed')
  }
  finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <form class="space-y-2" @submit.prevent="handleSubmit">
    <div v-if="errorMessage" class="rounded-[var(--gj-radius-md)] bg-[var(--gj-danger-light)] px-3 py-2 text-xs text-[var(--gj-danger)]">
      {{ errorMessage }}
    </div>
    <textarea
      v-model="content"
      :placeholder="placeholder ?? t('commentForm.placeholder')"
      rows="3"
      maxlength="5000"
      class="w-full rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] px-3 py-2.5 text-base leading-6 text-[var(--gj-text)] outline-none transition-colors focus:border-[var(--gj-primary)] sm:text-sm"
    />

    <!-- Image previews -->
    <div v-if="imageUrls.length > 0" class="flex flex-wrap gap-2">
      <div
        v-for="(url, index) in imageUrls"
        :key="url"
        class="group relative h-16 w-16 overflow-hidden rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)]"
      >
        <img :src="url" class="h-full w-full object-cover" alt="uploaded">
        <button
          type="button"
          class="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--gj-mask)] text-white opacity-0 transition-opacity group-hover:opacity-100"
          @click="removeImage(index)"
        >
          <i class="fa-solid fa-xmark text-[8px]" />
        </button>
      </div>
      <div v-if="isUploading" class="flex h-16 w-16 items-center justify-center rounded-[var(--gj-radius-sm)] border border-dashed border-[var(--gj-border)]">
        <i class="fa-solid fa-spinner fa-spin text-sm text-[var(--gj-muted)]" />
      </div>
    </div>

    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="flex items-center gap-1 rounded-[var(--gj-radius-sm)] px-2.5 py-1.5 text-xs text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
          :disabled="isUploading"
          @click="openFilePicker"
        >
          <i class="fa-regular fa-image text-[11px]" />
          <span>{{ t('commentForm.imageBtn') }}</span>
        </button>
        <input
          ref="fileInputRef"
          type="file"
          accept="image/*"
          multiple
          class="hidden"
          @change="handleFileChange"
        >
        <span class="text-xs text-[var(--gj-muted)]">{{ content.length }} / 5000</span>
      </div>
      <button
        type="submit"
        :disabled="!canSubmit"
        class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-4 py-2 text-xs font-semibold text-white transition-opacity disabled:opacity-50"
      >
        {{ isSubmitting ? t('commentForm.submitting') : t('commentForm.submit') }}
      </button>
    </div>
  </form>
</template>
