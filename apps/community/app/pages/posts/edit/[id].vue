<script setup lang="ts">
import type { UploadedFile } from '../../../utils/community-api'
import { useGjSeo } from '@goodjob/ui/composables/seo'
import { fetchCommunityPost, updateCommunityPost, uploadFiles } from '../../../utils/community-api'

useGjSeo({
  title: '编辑帖子 · GoodJob.Guide',
  description: 'GoodJob.Guide 职场社区编辑帖子',
  canonicalUrl: 'https://community.goodjob.guide/new-post',
  siteName: 'GoodJob.Guide · 职场社区',
  robots: 'noindex,nofollow',
})

definePageMeta({
  layout: 'default',
  middleware: 'auth',
})

const route = useRoute()
const router = useRouter()
const runtimeConfig = useRuntimeConfig()
const { t } = useCommunityI18n()

const postId = computed(() => String(route.params.id))

const { data } = await useAsyncData(`edit-post-${postId.value}`, () =>
  fetchCommunityPost(runtimeConfig.public.gatewayApiBase, postId.value))

if (!data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found' })
}

const postMetadata = computed(() => (data.value?.metadata ?? {}) as Record<string, unknown>)
const contentFormat = computed(() => postMetadata.value.contentFormat as string | undefined)
const isRichContent = computed(() => contentFormat.value === 'html')

const title = ref(data.value.title)
const isSubmitting = ref(false)
const errorMessage = ref('')
// 从已有 metadata 加载附件
const existingAttachments = Array.isArray(postMetadata.value.attachments)
  ? (postMetadata.value.attachments as Array<{ id: string, url: string, name: string }>).map(att => ({
      id: att.id,
      url: att.url,
      originalName: att.name,
      mimeType: '',
      size: 0,
    }))
  : []

// 从内容中提取嵌入的 markdown 图片，加入附件列表
const MARKDOWN_IMAGE_RE = /!\[([^\]]*)\]\(([^)]+)\)/g
let initialContent = data.value.content
const contentImages: UploadedFile[] = []

if (contentFormat.value !== 'markdown') {
  const matches = [...initialContent.matchAll(MARKDOWN_IMAGE_RE)]
  for (const m of matches) {
    const url = m[2]!
    const name = m[1] || 'attachment'
    if (!existingAttachments.some(a => a.url === url)) {
      contentImages.push({
        id: `extracted-${contentImages.length}`,
        url,
        originalName: name,
        mimeType: '',
        size: 0,
      })
    }
  }
  // 移除内容中的 markdown 图片语法
  initialContent = initialContent.replace(MARKDOWN_IMAGE_RE, '').replace(/\n{3,}/g, '\n\n').trim()
}

const content = ref(initialContent)
const attachedImages = ref<UploadedFile[]>([...existingAttachments, ...contentImages])
const uploadingImages = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

// ──────── Board-specific fields ────────
const BOARD_FIELD_MAP: Record<string, Array<{ key: string, labelKey: string, placeholderKey: string, type?: string, max?: number, min?: number }>> = {
  'beware-alerts': [
    { key: 'companyName', labelKey: 'postEditor.fieldCompanyName', placeholderKey: 'postEditor.fieldCompanyNamePh' },
    { key: 'eventTime', labelKey: 'postEditor.fieldEventTime', placeholderKey: 'postEditor.fieldEventTimePh', type: 'datetime-local' },
    { key: 'issueType', labelKey: 'postEditor.fieldIssueType', placeholderKey: 'postEditor.fieldIssueTypePh' },
  ],
  'company-reviews': [
    { key: 'companyName', labelKey: 'postEditor.fieldCompanyName', placeholderKey: 'postEditor.fieldCompanyNamePh' },
    { key: 'workExperience', labelKey: 'postEditor.fieldWorkExp', placeholderKey: 'postEditor.fieldWorkExpPh', type: 'number', min: 1 },
    { key: 'rating', labelKey: 'postEditor.fieldRating', placeholderKey: 'postEditor.fieldRatingPh', type: 'number', min: 1, max: 100 },
  ],
  'interview-job-search': [
    { key: 'companyName', labelKey: 'postEditor.fieldCompanyName', placeholderKey: 'postEditor.fieldCompanyNamePh' },
    { key: 'interviewRounds', labelKey: 'postEditor.fieldInterviewRounds', placeholderKey: 'postEditor.fieldInterviewRoundsPh' },
  ],
  'salary-benefits': [
    { key: 'companyName', labelKey: 'postEditor.fieldCompanyName', placeholderKey: 'postEditor.fieldCompanyNamePh' },
    { key: 'salaryStructure', labelKey: 'postEditor.fieldSalaryStructure', placeholderKey: 'postEditor.fieldSalaryStructurePh' },
    { key: 'workExperience', labelKey: 'postEditor.fieldWorkExp', placeholderKey: 'postEditor.fieldWorkExpPh', type: 'number', min: 1 },
  ],
  'career-choices': [],
  'workplace-growth': [
    { key: 'workExperience', labelKey: 'postEditor.fieldWorkExp', placeholderKey: 'postEditor.fieldWorkExpPh', type: 'number', min: 1 },
  ],
  'industry-observation': [],
  'qa-help': [],
}

const boardSlug = computed(() => data.value?.board.slug ?? '')
const boardSpecificFields = computed(() => BOARD_FIELD_MAP[boardSlug.value] ?? [])

// Pre-fill board fields from existing metadata
const boardFields = reactive<Record<string, string>>({})
for (const field of Object.values(BOARD_FIELD_MAP).flat()) {
  const val = postMetadata.value[field.key]
  boardFields[field.key] = val != null ? String(val) : ''
}

async function handleEditorImageUpload(file: File): Promise<string> {
  const uploaded = await uploadFiles(runtimeConfig.public.gatewayApiBase, [file])
  const first = uploaded[0]
  if (!first)
    throw new Error(t('editPost.uploadFailed'))
  return first.url
}

async function handleImageUpload(event: Event) {
  const input = event.target as HTMLInputElement
  const files = input.files
  if (!files || files.length === 0)
    return

  const imageFiles = [...files].filter(f => f.type.startsWith('image/'))
  if (imageFiles.length === 0)
    return

  uploadingImages.value = true
  try {
    const uploaded = await uploadFiles(runtimeConfig.public.gatewayApiBase, imageFiles)
    attachedImages.value.push(...uploaded)
  }
  catch {
    errorMessage.value = t('editPost.uploadFailed')
  }
  finally {
    uploadingImages.value = false
    if (input)
      input.value = ''
  }
}

function removeImage(index: number) {
  attachedImages.value.splice(index, 1)
}

const canSubmit = computed(() =>
  title.value.trim().length > 0
  && content.value.trim().length > 0
  && !isSubmitting.value,
)

async function handleSubmit() {
  if (!canSubmit.value)
    return
  isSubmitting.value = true
  errorMessage.value = ''

  try {
    // Build metadata: preserve internal fields + update board-specific fields only
    const PRESERVED_KEYS = ['contentFormat', 'postType']
    const mergedMetadata: Record<string, unknown> = {}
    for (const key of PRESERVED_KEYS) {
      if (postMetadata.value[key] != null) {
        mergedMetadata[key] = postMetadata.value[key]
      }
    }
    // 使用当前附件列表（可能已增删）
    if (attachedImages.value.length > 0) {
      mergedMetadata.attachments = attachedImages.value.map(img => ({
        id: img.id,
        url: img.url,
        name: img.originalName,
      }))
    }
    for (const field of boardSpecificFields.value) {
      const val = String(boardFields[field.key] ?? '').trim()
      if (val) {
        mergedMetadata[field.key] = val
      }
    }

    await updateCommunityPost(runtimeConfig.public.gatewayApiBase, postId.value, {
      title: title.value.trim(),
      content: content.value.trim(),
      metadata: mergedMetadata,
    })
    clearNuxtData(`community-post-${postId.value}`)
    router.back()
  }
  catch (err: unknown) {
    const error = err as { data?: { message?: string } }
    errorMessage.value = error?.data?.message ?? t('editPost.updateFailed')
  }
  finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl px-4 py-8">
    <div class="mb-6 flex items-center gap-2">
      <NuxtLink
        :to="`/p/${postId}`"
        class="inline-flex items-center gap-1.5 rounded-[var(--gj-radius-sm)] px-2 py-1 text-xs text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
      >
        <i class="fa-solid fa-arrow-left text-[11px]" />
        <span>{{ t('editPost.backToPost') }}</span>
      </NuxtLink>
      <h1 class="text-xl font-bold text-[var(--gj-text)]">
        {{ t('editPost.title') }}
      </h1>
    </div>

    <form class="space-y-4" @submit.prevent="handleSubmit">
      <div v-if="errorMessage" class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-danger-light)] p-3 text-sm text-[var(--gj-danger)]">
        {{ errorMessage }}
      </div>

      <div class="flex flex-wrap gap-3 text-xs text-[var(--gj-muted)]">
        <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1">
          {{ data?.board.name }}
        </span>
        <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1">
          {{ data?.author.isAnonymous ? t('editPost.anonymousPublish') : t('editPost.publicPublish') }}
        </span>
      </div>

      <!-- Tags (read-only) -->
      <div v-if="data?.tags?.length" class="flex flex-wrap gap-1.5">
        <span
          v-for="tag in data.tags"
          :key="tag.id"
          class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2.5 py-1 text-xs text-[var(--gj-primary)]"
        >
          #{{ tag.name }}
        </span>
      </div>

      <!-- Industries & Regions (read-only) -->
      <div v-if="data?.industries?.length || data?.regions?.length" class="flex flex-wrap gap-1.5">
        <span
          v-for="region in data?.regions"
          :key="region.id"
          class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2.5 py-1 text-xs text-[var(--gj-text)]"
        >
          {{ region.name }}
        </span>
        <span
          v-for="industry in data?.industries"
          :key="industry.id"
          class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2.5 py-1 text-xs text-[var(--gj-text)]"
        >
          {{ industry.name }}
        </span>
      </div>

      <div>
        <label for="edit-title" class="mb-1 block text-sm font-medium text-[var(--gj-text)]">{{ t('editPost.titleLabel') }}</label>
        <input
          id="edit-title"
          v-model="title"
          type="text"
          :placeholder="t('editPost.titlePlaceholder')"
          maxlength="200"
          required
          class="w-full rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-panel)] px-3 py-2 text-sm text-[var(--gj-text)]"
        >
      </div>

      <div>
        <label class="mb-1 block text-sm font-medium text-[var(--gj-text)]">{{ t('editPost.contentLabel') }}</label>
        <RichTextEditor
          v-if="isRichContent"
          v-model="content"
          :upload-image="handleEditorImageUpload"
        />
        <template v-else>
          <textarea
            id="edit-content"
            v-model="content"
            :placeholder="t('editPost.contentPlaceholder')"
            rows="16"
            maxlength="50000"
            required
            class="w-full rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-panel)] px-3 py-2 text-sm leading-6 text-[var(--gj-text)]"
          />
          <div class="mt-1 text-right text-xs text-[var(--gj-muted)]">
            {{ content.length }} / 50000
          </div>
        </template>
      </div>

      <!-- Board-specific fields -->
      <div v-if="boardSpecificFields.length > 0" class="space-y-3">
        <h3 class="text-sm font-medium text-[var(--gj-text)]">
          {{ t('postEditor.relatedInfo') }}
        </h3>
        <div v-for="field in boardSpecificFields" :key="field.key">
          <label class="mb-1 block text-xs text-[var(--gj-muted)]">{{ t(field.labelKey as any) }}</label>
          <GjDateTimePicker
            v-if="field.type === 'datetime-local'"
            :model-value="boardFields[field.key] ?? ''"
            :placeholder="t(field.placeholderKey as any)"
            @update:model-value="boardFields[field.key] = $event"
          />
          <input
            v-else
            v-model="boardFields[field.key]"
            :type="field.type ?? 'text'"
            :placeholder="t(field.placeholderKey as any)"
            :min="field.min"
            :max="field.max"
            :step="field.type === 'number' ? 1 : undefined"
            class="w-full rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-panel)] px-3 py-1.5 text-sm text-[var(--gj-text)] outline-none transition-colors focus:border-[var(--gj-primary)]"
          >
        </div>
      </div>

      <div>
        <label class="mb-1 block text-sm font-medium text-[var(--gj-text)]">{{ t('editPost.attachments') }}</label>
        <input
          ref="fileInputRef"
          type="file"
          accept="image/*"
          multiple
          class="hidden"
          @change="handleImageUpload"
        >
        <div class="flex flex-wrap items-center gap-2">
          <div
            v-for="(img, idx) in attachedImages"
            :key="img.id"
            class="group relative h-16 w-16 overflow-hidden rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)]"
          >
            <img :src="img.url" :alt="img.originalName" class="h-full w-full object-cover">
            <button
              type="button"
              class="absolute inset-0 flex items-center justify-center bg-[var(--gj-mask)] text-white sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100"
              @click="removeImage(idx)"
            >
              <i class="fa-solid fa-xmark text-sm" />
            </button>
          </div>
          <button
            type="button"
            class="flex h-16 w-16 items-center justify-center rounded-[var(--gj-radius-sm)] border border-dashed border-[var(--gj-border)] text-[var(--gj-muted)] transition-colors hover:border-[var(--gj-primary)] hover:text-[var(--gj-primary)]"
            :disabled="uploadingImages"
            @click="fileInputRef?.click()"
          >
            <i v-if="uploadingImages" class="fa-solid fa-spinner fa-spin text-sm" />
            <i v-else class="fa-solid fa-plus text-sm" />
          </button>
        </div>
      </div>

      <div class="flex gap-3">
        <NuxtLink
          :to="`/p/${postId}`"
          class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-4 py-2.5 text-sm text-[var(--gj-text)]"
        >
          {{ t('common.cancel') }}
        </NuxtLink>
        <button
          type="submit"
          :disabled="!canSubmit"
          class="flex-1 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-4 py-2.5 text-sm font-medium text-white transition-opacity disabled:opacity-50"
        >
          {{ isSubmitting ? t('editPost.saving') : t('editPost.save') }}
        </button>
      </div>
    </form>
  </div>
</template>
