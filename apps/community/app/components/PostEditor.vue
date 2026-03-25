<script setup lang="ts">
import type { CommunityBootstrapBoard, DiscoveryTagItem, MyCircleItem } from '../utils/community'
import type { CreatePostPayload, UploadedFile } from '../utils/community-api'
import { useTracker } from '@goodjob/tracker/composable'
import { createCommunityPost, createCommunityTag, fetchCommunityBootstrap, fetchDiscoveryTags, fetchMyCircles, uploadFiles } from '../utils/community-api'

const props = defineProps<{
  initialBoardId?: string
}>()

const emit = defineEmits<{
  published: [postId: string]
}>()

const runtimeConfig = useRuntimeConfig()
const router = useRouter()
const auth = useCommunityAuth()
const { t } = useCommunityI18n()
const { track } = useTracker()

// ──────── 基础状态 ────────
const title = ref('')
const content = ref('')
const boardId = ref(props.initialBoardId ?? '')

// 父组件切换板块时同步 boardId
watch(() => props.initialBoardId, (newId) => {
  if (newId && newId !== boardId.value) {
    boardId.value = newId
  }
})
const postType = ref<'poll' | 'text'>('text')
const isSubmitting = ref(false)
const errorMessage = ref('')

// ──────── 下拉框管理 ────────
const activeDropdown = ref<'circle' | 'industry' | 'region' | 'tag' | null>(null)
const dropdownDropUp = ref(false)

// ──────── 投票状态 ────────
const pollOptions = ref<string[]>(['', ''])
const pollAllowMultiple = ref(false)
const pollDeadline = ref('')

// ──────── 标签状态 ────────
const tagSearch = ref('')
const selectedTags = ref<DiscoveryTagItem[]>([])
const tagSearchResults = ref<DiscoveryTagItem[]>([])
const creatingTag = ref(false)

// ──────── 圈子同步 ────────
const selectedCircleIds = ref<string[]>([])
const myCircles = ref<MyCircleItem[]>([])
const circleSearch = ref('')

// ──────── 可选区域展开 ────────
const pollExpanded = ref(false)
const tagsExpanded = ref(false)

// ──────── 社区规则勾选 ────────
const agreedToRules = ref(false)

// ──────── 草稿自动保存 ────────
const DRAFT_KEY = 'gj-post-draft'

interface PostDraft {
  title: string
  content: string
  boardId: string
  postType: 'poll' | 'text'
  pollOptions: string[]
  pollAllowMultiple: boolean
  savedAt: number
}

function saveDraft() {
  if (!import.meta.client)
    return
  const draft: PostDraft = {
    title: title.value,
    content: content.value,
    boardId: boardId.value,
    postType: postType.value,
    pollOptions: pollOptions.value,
    pollAllowMultiple: pollAllowMultiple.value,
    savedAt: Date.now(),
  }
  // 至少有标题或内容才保存
  if (!draft.title.trim() && !draft.content.trim())
    return
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  }
  catch {
    // storage full or unavailable
  }
}

function loadDraft() {
  if (!import.meta.client)
    return
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw)
      return
    const draft = JSON.parse(raw) as PostDraft
    // 超过 7 天的草稿不恢复
    if (Date.now() - draft.savedAt > 7 * 24 * 60 * 60 * 1000) {
      localStorage.removeItem(DRAFT_KEY)
      return
    }
    title.value = draft.title ?? ''
    content.value = draft.content ?? ''
    // boardId 不从草稿恢复，使用 URL 参数或默认值
    if (draft.postType)
      postType.value = draft.postType
    if (Array.isArray(draft.pollOptions) && draft.pollOptions.length >= 2) {
      pollOptions.value = draft.pollOptions
    }
    pollAllowMultiple.value = draft.pollAllowMultiple ?? false
  }
  catch {
    // corrupt data
  }
}

function clearDraft() {
  if (!import.meta.client)
    return
  localStorage.removeItem(DRAFT_KEY)
}

// 自动保存：监听关键字段变化
let draftTimer: ReturnType<typeof setTimeout> | null = null
watch([title, content, boardId, postType, pollOptions, pollAllowMultiple], () => {
  if (draftTimer)
    clearTimeout(draftTimer)
  draftTimer = setTimeout(saveDraft, 2000)
}, { deep: true })

onMounted(() => {
  // 恢复草稿（仅恢复标题和内容，不覆盖当前板块选择）
  loadDraft()
})

onBeforeUnmount(() => {
  if (draftTimer)
    clearTimeout(draftTimer)
})

// ──────── 图片上传 ────────
const attachedImages = ref<UploadedFile[]>([])
const uploadingImages = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

// ──────── Bootstrap 数据 ────────
const { data: bootstrapData } = await useAsyncData('post-editor-bootstrap', () =>
  fetchCommunityBootstrap(runtimeConfig.public.gatewayApiBase))

const boards = computed<CommunityBootstrapBoard[]>(() => bootstrapData.value?.boards ?? [])
const industries = computed(() => bootstrapData.value?.industries ?? [])
const regions = computed(() => bootstrapData.value?.regions ?? [])

const selectedBoard = computed(() => boards.value.find(b => b.id === boardId.value))

const speakingMode = computed(() => selectedBoard.value?.speakingMode ?? 'public')
const isAnonymousBoard = computed(() => speakingMode.value === 'anonymous')

// ──────── 匿名令牌 ────────
const anonymousIdentityId = computed(() => {
  if (!isAnonymousBoard.value)
    return undefined
  return auth.anonymousToken.value?.identityId
})

// ──────── 标签 ────────
const { data: allTags } = await useAsyncData('post-editor-tags', () =>
  fetchDiscoveryTags(runtimeConfig.public.gatewayApiBase))

watch(tagSearch, (val) => {
  const query = val.trim().toLowerCase()
  if (!query) {
    tagSearchResults.value = []
    return
  }
  const existing = new Set(selectedTags.value.map(t => t.id))
  tagSearchResults.value = (allTags.value ?? [])
    .filter(t => !existing.has(t.id) && t.name.toLowerCase().includes(query))
    .slice(0, 10)
  activeDropdown.value = 'tag'
})

function selectTag(tag: DiscoveryTagItem) {
  if (selectedTags.value.length >= 5)
    return
  if (selectedTags.value.some(t => t.id === tag.id))
    return
  selectedTags.value.push(tag)
  tagSearch.value = ''
  activeDropdown.value = null
}

function removeTag(tagId: string) {
  selectedTags.value = selectedTags.value.filter(t => t.id !== tagId)
}

async function handleCreateTag() {
  const name = tagSearch.value.trim()
  if (!name || creatingTag.value)
    return
  creatingTag.value = true
  try {
    const result = await createCommunityTag(runtimeConfig.public.gatewayApiBase, name)
    selectTag({ id: result.id, name: result.name, slug: result.slug, usageCount: 0 })
  }
  catch (err: unknown) {
    const error = err as { data?: { message?: string }, statusCode?: number }
    errorMessage.value = error?.data?.message ?? t('postEditor.createTagFailed', { error: String(error?.statusCode ?? '?') })
  }
  finally {
    creatingTag.value = false
  }
}

// ──────── 下拉框点击外部关闭 ────────
function handleDocumentClick(event: MouseEvent) {
  if (activeDropdown.value) {
    const container = (event.target as HTMLElement).closest?.('[data-dropdown]')
    if (!container) {
      activeDropdown.value = null
    }
  }
}

function openDropdown(name: typeof activeDropdown.value, event?: Event) {
  if (activeDropdown.value === name) {
    activeDropdown.value = null
    return
  }
  dropdownDropUp.value = false
  if (event?.target instanceof HTMLElement) {
    const rect = event.target.getBoundingClientRect()
    dropdownDropUp.value = window.innerHeight - rect.bottom < 260
  }
  activeDropdown.value = name
}

// ──────── 加载我的圈子 + 初始化 ────────
onMounted(async () => {
  document.addEventListener('click', handleDocumentClick)

  if (auth.isLoggedIn.value) {
    try {
      myCircles.value = await fetchMyCircles(runtimeConfig.public.gatewayApiBase)
    }
    catch {
      // ignore
    }
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
})

// ──────── 板块动态 placeholder ────────
const BOARD_PLACEHOLDERS: Record<string, string> = {
  'interview-job-search': 'postEditor.placeholder.interview',
  'salary-benefits': 'postEditor.placeholder.salary',
  'workplace-growth': 'postEditor.placeholder.workplace',
  'career-choices': 'postEditor.placeholder.workplace',
}

const contentPlaceholder = computed(() => {
  const key = BOARD_PLACEHOLDERS[selectedBoard.value?.slug ?? '']
  return key ? t(key as any) : t('postEditor.placeholder.default' as any)
})

// ──────── 行业/地区选择（搜索式下拉） ────────
const selectedIndustryIds = ref<string[]>([])
const selectedRegionIds = ref<string[]>([])
const industrySearch = ref('')
const regionSearch = ref('')

// 切换板块时重置板块相关状态和校验，保留用户已输入的内容
watch(boardId, () => {
  // 重置板块相关选择
  selectedIndustryIds.value = []
  selectedRegionIds.value = []
  selectedCircleIds.value = []
  selectedTags.value = []
  tagSearch.value = ''
  industrySearch.value = ''
  regionSearch.value = ''
  circleSearch.value = ''
  // 重置校验和错误状态
  errorMessage.value = ''
  activeDropdown.value = null
  // 重置 UI 展开状态
  pollExpanded.value = false
  tagsExpanded.value = false
})

const filteredIndustries = computed(() => {
  const query = industrySearch.value.trim().toLowerCase()
  const topLevel = industries.value.filter(i => !i.parentId)
  if (!query)
    return topLevel
  return topLevel.filter(i => i.name.toLowerCase().includes(query))
})

const filteredRegions = computed(() => {
  const query = regionSearch.value.trim().toLowerCase()
  if (!query)
    return []
  return regions.value.filter(r => r.name.toLowerCase().includes(query))
})

const filteredCircles = computed(() => {
  const query = circleSearch.value.trim().toLowerCase()
  if (!query)
    return myCircles.value
  return myCircles.value.filter(c => c.name.toLowerCase().includes(query))
})

function toggleIndustry(id: string) {
  if (selectedIndustryIds.value.includes(id)) {
    selectedIndustryIds.value = selectedIndustryIds.value.filter(i => i !== id)
  }
  else if (selectedIndustryIds.value.length < 3) {
    selectedIndustryIds.value.push(id)
  }
}

function toggleRegion(id: string) {
  if (selectedRegionIds.value.includes(id)) {
    selectedRegionIds.value = selectedRegionIds.value.filter(i => i !== id)
  }
  else if (selectedRegionIds.value.length < 2) {
    selectedRegionIds.value.push(id)
  }
}

function toggleCircle(id: string) {
  if (selectedCircleIds.value.includes(id)) {
    selectedCircleIds.value = selectedCircleIds.value.filter(i => i !== id)
  }
  else if (selectedCircleIds.value.length < 3) {
    selectedCircleIds.value.push(id)
  }
}

const selectedIndustryNames = computed(() =>
  selectedIndustryIds.value.map(id => industries.value.find(i => i.id === id)?.name).filter(Boolean),
)

const selectedRegionNames = computed(() =>
  selectedRegionIds.value.map(id => regions.value.find(r => r.id === id)?.name).filter(Boolean),
)

const selectedCircleNames = computed(() =>
  selectedCircleIds.value.map(id => myCircles.value.find(c => c.id === id)?.name).filter(Boolean),
)

const boardNeedsIndustry = computed(() => {
  const slug = selectedBoard.value?.slug ?? ''
  return ['company-reviews', 'interview-job-search', 'salary-benefits', 'career-choices', 'workplace-growth', 'industry-observation', 'beware-alerts'].includes(slug)
})

const boardNeedsRegion = computed(() => {
  const slug = selectedBoard.value?.slug ?? ''
  return ['company-reviews', 'interview-job-search', 'salary-benefits', 'career-choices', 'industry-observation', 'beware-alerts'].includes(slug)
})

// ──────── 投票操作 ────────
function addPollOption() {
  if (pollOptions.value.length < 10) {
    pollOptions.value.push('')
  }
}

function removePollOption(index: number) {
  if (pollOptions.value.length > 2) {
    pollOptions.value.splice(index, 1)
  }
}

// ──────── 图片上传 ────────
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
    errorMessage.value = t('postEditor.uploadFailed')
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

async function handleEditorImageUpload(file: File): Promise<string> {
  const uploaded = await uploadFiles(runtimeConfig.public.gatewayApiBase, [file])
  const first = uploaded[0]
  if (!first)
    throw new Error(t('postEditor.editorUploadFailed'))
  return first.url
}

// ──────── 提交验证 ────────
const canSubmit = computed(() => {
  if (!boardId.value || !title.value.trim() || title.value.trim().length < 5 || isSubmitting.value || !agreedToRules.value)
    return false
  if (postType.value === 'poll') {
    const validOptions = pollOptions.value.filter(o => o.trim())
    if (validOptions.length < 2)
      return false
  }
  else {
    if (!content.value.trim())
      return false
  }
  return true
})

// ──────── 提交 ────────
async function handleSubmit() {
  if (!canSubmit.value)
    return
  isSubmitting.value = true
  errorMessage.value = ''

  try {
    const metadata: Record<string, unknown> = {
      postType: postType.value,
      contentFormat: 'html',
    }

    // 图片附件
    if (attachedImages.value.length > 0) {
      metadata.attachments = attachedImages.value.map(img => ({
        id: img.id,
        url: img.url,
        name: img.originalName,
      }))
    }

    const payload: CreatePostPayload = {
      boardId: boardId.value,
      title: title.value.trim(),
      content: postType.value === 'poll'
        ? content.value.trim() || t('postEditor.pollDefaultContent')
        : content.value.trim(),
      speakingMode: speakingMode.value,
      anonymousIdentityId: anonymousIdentityId.value,
      metadata,
      tagIds: selectedTags.value.map(t => t.id),
      industryIds: selectedIndustryIds.value.length ? selectedIndustryIds.value : undefined,
      regionIds: selectedRegionIds.value.length ? selectedRegionIds.value : undefined,
      circleIds: selectedCircleIds.value.length ? selectedCircleIds.value : undefined,
    }

    if (postType.value === 'poll') {
      payload.pollOptions = pollOptions.value.filter(o => o.trim()).map(o => o.trim())
      payload.pollAllowMultiple = pollAllowMultiple.value
      if (pollDeadline.value) {
        payload.pollDeadline = new Date(pollDeadline.value).toISOString()
      }
    }

    const anonToken = isAnonymousBoard.value ? auth.anonymousToken.value?.token : undefined
    const post = await createCommunityPost(runtimeConfig.public.gatewayApiBase, payload, anonToken)
    const postId = String(post.id)
    track('post_create', { postId, boardId: boardId.value }, 'content')
    clearDraft()
    emit('published', postId)
    await router.replace(`/p/${postId}`)
  }
  catch (err: unknown) {
    const error = err as { data?: { message?: string } }
    errorMessage.value = error?.data?.message ?? t('postEditor.publishFailed')
  }
  finally {
    isSubmitting.value = false
  }
}

const policyCenterBase = computed(() => runtimeConfig.public.policyCenterBase as string || '')
</script>

<template>
  <form class="space-y-3 sm:space-y-4" @submit.prevent="handleSubmit">
    <!-- Error message -->
    <div v-if="errorMessage" class="rounded-[var(--gj-radius-md)] bg-[var(--gj-danger-light)] p-3 text-sm text-[var(--gj-danger)]">
      {{ errorMessage }}
    </div>

    <!-- 1. Post type + optional toggles -->
    <div class="flex items-center gap-3">
      <GjTabs
        v-model="postType"
        :tabs="[
          { label: t('postEditor.typeText'), value: 'text' },
          { label: t('postEditor.typePoll'), value: 'poll' },
        ]"
        class="flex-1"
      />
      <div class="flex items-center gap-2">
        <button
          v-if="postType === 'text'"
          type="button"
          class="flex items-center gap-1.5 rounded-[var(--gj-radius-sm)] border border-dashed px-3.5 py-[6px] text-[13px] transition-all"
          :class="pollExpanded ? 'border-[var(--gj-primary)] text-[var(--gj-primary)]' : 'border-[var(--gj-border)] text-[var(--gj-muted)] hover:border-[var(--gj-primary)] hover:text-[var(--gj-primary)]'"
          @click="pollExpanded = !pollExpanded; if (pollExpanded) postType = 'poll'"
        >
          <i class="fa-solid fa-chart-bar text-[11px]" />
          {{ t('postEditor.addPoll') }}
        </button>
        <button
          type="button"
          class="flex items-center gap-1.5 rounded-[var(--gj-radius-sm)] border border-dashed px-3.5 py-[6px] text-[13px] transition-all"
          :class="tagsExpanded ? 'border-[var(--gj-primary)] text-[var(--gj-primary)]' : 'border-[var(--gj-border)] text-[var(--gj-muted)] hover:border-[var(--gj-primary)] hover:text-[var(--gj-primary)]'"
          @click="tagsExpanded = !tagsExpanded"
        >
          <i class="fa-solid fa-tag text-[11px]" />
          {{ t('postEditor.addTags') }}
        </button>
      </div>
    </div>

    <!-- 2. Title -->
    <div>
      <div class="flex items-center justify-between">
        <label for="post-title" class="mb-1 block text-sm font-medium text-[var(--gj-text)]">{{ t('postEditor.titleLabel') }}</label>
        <span class="text-xs" :class="title.length > 0 && title.length < 5 ? 'text-[var(--gj-danger)]' : 'text-[var(--gj-muted)]'">{{ title.length }}/50</span>
      </div>
      <input
        id="post-title"
        v-model="title"
        type="text"
        :placeholder="t('postEditor.titlePlaceholder')"
        maxlength="50"
        required
        class="w-full rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] px-3 py-2 text-sm text-[var(--gj-text)] outline-none transition-colors focus:border-[var(--gj-primary)]"
      >
      <p v-if="title.length > 0 && title.length < 5" class="mt-1 text-xs text-[var(--gj-danger)]">
        {{ t('postEditor.titleMinLength') }}
      </p>
    </div>

    <!-- 3a. Text mode -->
    <div v-if="postType === 'text'">
      <label class="mb-1 block text-sm font-medium text-[var(--gj-text)]">{{ t('postEditor.contentLabel') }}</label>
      <RichTextEditor
        v-model="content"
        :placeholder="contentPlaceholder"
        :upload-image="handleEditorImageUpload"
      />

      <!-- Image attachments -->
      <div class="mt-2">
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
            class="group relative h-14 w-14 overflow-hidden rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] sm:h-16 sm:w-16"
          >
            <img :src="img.url" :alt="img.originalName" class="h-full w-full object-cover">
            <button
              type="button"
              class="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 transition-opacity group-hover:opacity-100"
              @click="removeImage(idx)"
            >
              <i class="fa-solid fa-xmark text-sm" />
            </button>
          </div>
          <button
            type="button"
            class="flex h-14 w-14 items-center justify-center rounded-[var(--gj-radius-md)] border border-dashed border-[var(--gj-border)] text-[var(--gj-muted)] transition-colors hover:border-[var(--gj-primary)] hover:text-[var(--gj-primary)] sm:h-16 sm:w-16"
            :disabled="uploadingImages"
            @click="fileInputRef?.click()"
          >
            <i v-if="uploadingImages" class="fa-solid fa-spinner fa-spin text-sm" />
            <i v-else class="fa-solid fa-plus text-sm" />
          </button>
        </div>
      </div>
    </div>

    <!-- 4b. Poll mode -->
    <Transition name="slide-up">
      <div v-if="postType === 'poll'" class="space-y-3">
        <label class="mb-1 block text-sm font-medium text-[var(--gj-text)]">{{ t('postEditor.pollOptionsLabel') }}</label>
        <div v-for="(_, idx) in pollOptions" :key="idx" class="flex items-center gap-2">
          <input
            v-model="pollOptions[idx]"
            type="text"
            :placeholder="t('postEditor.pollOptionPlaceholder', { n: idx + 1 })"
            maxlength="200"
            class="flex-1 rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] px-3 py-2 text-sm text-[var(--gj-text)] outline-none transition-colors focus:border-[var(--gj-primary)]"
          >
          <button
            v-if="pollOptions.length > 2"
            type="button"
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--gj-radius-sm)] text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-danger)]"
            @click="removePollOption(idx)"
          >
            <i class="fa-solid fa-xmark text-xs" />
          </button>
        </div>
        <button
          v-if="pollOptions.length < 10"
          type="button"
          class="flex w-full items-center justify-center gap-1.5 rounded-[var(--gj-radius-md)] border border-dashed border-[var(--gj-border)] px-3 py-2 text-xs text-[var(--gj-primary)] transition-colors hover:border-[var(--gj-primary)] hover:bg-[var(--gj-primary-lighter)]"
          @click="addPollOption"
        >
          <i class="fa-solid fa-plus text-[10px]" />
          {{ t('postEditor.addOption') }}
        </button>

        <div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
          <GjCheckbox v-model="pollAllowMultiple" :label="t('postEditor.allowMultiple')" />
          <div class="flex items-center gap-2">
            <span class="shrink-0 text-sm text-[var(--gj-text)]">{{ t('postEditor.deadline') }}</span>
            <GjDateTimePicker v-model="pollDeadline" :placeholder="t('postEditor.deadlinePlaceholder')" />
          </div>
        </div>

        <div>
          <label class="mb-1 block text-sm font-medium text-[var(--gj-text)]">{{ t('postEditor.pollNoteLabel') }}</label>
          <textarea
            v-model="content"
            :placeholder="t('postEditor.pollNotePlaceholder')"
            rows="4"
            class="w-full resize-y rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] px-3 py-2 text-sm leading-7 text-[var(--gj-text)] outline-none transition-colors focus:border-[var(--gj-primary)]"
            style="min-height: 120px; max-height: 300px;"
          />
        </div>
      </div>
    </Transition>

    <!-- 5. Tags (below content, collapsed by default) -->
    <Transition name="slide-up">
      <div v-if="tagsExpanded">
        <label class="mb-1 block text-sm font-medium text-[var(--gj-text)]">{{ t('postEditor.tagsLabel') }}</label>
        <div class="flex flex-wrap gap-1.5">
          <span
            v-for="tag in selectedTags"
            :key="tag.id"
            class="inline-flex items-center gap-1 rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2.5 py-1 text-xs text-[var(--gj-text)]"
          >
            {{ tag.name }}
            <button type="button" class="ml-0.5 text-[var(--gj-muted)] hover:text-[var(--gj-text)]" @click="removeTag(tag.id)">
              <i class="fa-solid fa-xmark text-[10px]" />
            </button>
          </span>
        </div>
        <div v-if="selectedTags.length < 5" class="relative mt-1.5" data-dropdown="tag" @click.stop>
          <input
            v-model="tagSearch"
            type="text"
            :placeholder="t('postEditor.tagSearchPlaceholder')"
            class="w-full rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] px-3 py-2 text-sm text-[var(--gj-text)] outline-none transition-colors focus:border-[var(--gj-primary)]"
            @focus="openDropdown('tag', $event)"
          >
          <div
            v-if="activeDropdown === 'tag' && (tagSearchResults.length > 0 || tagSearch.trim())"
            class="absolute left-0 z-10 max-h-40 w-full overflow-y-auto rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] py-1 shadow-[var(--gj-shadow-lg)]"
            :class="dropdownDropUp ? 'bottom-full mb-1' : 'top-full mt-1'"
          >
            <button
              v-for="tag in tagSearchResults"
              :key="tag.id"
              type="button"
              class="flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--gj-hover)]"
              @click="selectTag(tag)"
            >
              <span class="text-[var(--gj-text)]">{{ tag.name }}</span>
              <span class="text-xs text-[var(--gj-muted)]">{{ t('postEditor.tagUsageCount', { count: tag.usageCount }) }}</span>
            </button>
            <button
              v-if="tagSearch.trim() && tagSearchResults.every(t => t.name.toLowerCase() !== tagSearch.trim().toLowerCase())"
              type="button"
              class="flex w-full items-center gap-1.5 px-3 py-2 text-left text-sm text-[var(--gj-primary)] transition-colors hover:bg-[var(--gj-hover)]"
              :disabled="creatingTag"
              @click="handleCreateTag"
            >
              <i class="fa-solid fa-plus text-[10px]" />
              {{ t('postEditor.createTag', { name: tagSearch.trim() }) }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 7. Industry picker (searchable dropdown, only for text posts) -->
    <div v-if="postType === 'text' && boardNeedsIndustry" class="space-y-2">
      <label class="block text-sm font-medium text-[var(--gj-text)]">{{ t('postEditor.industryLabel') }}</label>
      <div v-if="selectedIndustryNames.length" class="flex flex-wrap gap-1.5">
        <span
          v-for="(name, idx) in selectedIndustryNames"
          :key="selectedIndustryIds[idx]"
          class="inline-flex items-center gap-1 rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2.5 py-1 text-xs text-[var(--gj-primary)]"
        >
          {{ name }}
          <button type="button" class="ml-0.5 hover:opacity-70" @click="toggleIndustry(selectedIndustryIds[idx]!)">
            <i class="fa-solid fa-xmark text-[10px]" />
          </button>
        </span>
      </div>
      <div class="relative" data-dropdown="industry" @click.stop>
        <input
          v-model="industrySearch"
          type="text"
          :placeholder="t('postEditor.industrySearch')"
          class="w-full rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] px-3 py-2 text-sm text-[var(--gj-text)] outline-none transition-colors focus:border-[var(--gj-primary)]"
          @focus="openDropdown('industry', $event)"
        >
        <div
          v-if="activeDropdown === 'industry' && filteredIndustries.length > 0"
          class="absolute left-0 z-10 max-h-48 w-full overflow-y-auto rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] py-1 shadow-[var(--gj-shadow-lg)]"
          :class="dropdownDropUp ? 'bottom-full mb-1' : 'top-full mt-1'"
        >
          <button
            v-for="item in filteredIndustries"
            :key="item.id"
            type="button"
            class="flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--gj-hover)]"
            @click="toggleIndustry(item.id)"
          >
            <span :class="selectedIndustryIds.includes(item.id) ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-text)]'">{{ item.name }}</span>
            <i v-if="selectedIndustryIds.includes(item.id)" class="fa-solid fa-check text-[10px] text-[var(--gj-primary)]" />
          </button>
        </div>
      </div>
    </div>

    <!-- 8. Region picker (searchable dropdown, max 2, only for text posts) -->
    <div v-if="postType === 'text' && boardNeedsRegion" class="space-y-2">
      <label class="block text-sm font-medium text-[var(--gj-text)]">
        {{ t('postEditor.regionLabel') }}
        <span class="font-normal text-[var(--gj-muted)]">{{ t('postEditor.regionMax') }}</span>
      </label>
      <div v-if="selectedRegionNames.length" class="flex flex-wrap gap-1.5">
        <span
          v-for="(name, idx) in selectedRegionNames"
          :key="selectedRegionIds[idx]"
          class="inline-flex items-center gap-1 rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2.5 py-1 text-xs text-[var(--gj-primary)]"
        >
          {{ name }}
          <button type="button" class="ml-0.5 hover:opacity-70" @click="toggleRegion(selectedRegionIds[idx]!)">
            <i class="fa-solid fa-xmark text-[10px]" />
          </button>
        </span>
      </div>
      <div class="relative" data-dropdown="region" @click.stop>
        <input
          v-model="regionSearch"
          type="text"
          :placeholder="t('postEditor.regionSearch')"
          class="w-full rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] px-3 py-2 text-sm text-[var(--gj-text)] outline-none transition-colors focus:border-[var(--gj-primary)]"
        >
        <div
          v-if="regionSearch.trim() && filteredRegions.length > 0"
          class="absolute left-0 z-10 max-h-48 w-full overflow-y-auto rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] py-1 shadow-[var(--gj-shadow-lg)]"
          :class="dropdownDropUp ? 'bottom-full mb-1' : 'top-full mt-1'"
        >
          <button
            v-for="item in filteredRegions"
            :key="item.id"
            type="button"
            class="flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--gj-hover)]"
            @click="toggleRegion(item.id)"
          >
            <span :class="selectedRegionIds.includes(item.id) ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-text)]'">{{ item.name }}</span>
            <i v-if="selectedRegionIds.includes(item.id)" class="fa-solid fa-check text-[10px] text-[var(--gj-primary)]" />
          </button>
        </div>
      </div>
    </div>

    <!-- 9. Circle sync (searchable dropdown, max 3) -->
    <div>
      <label class="mb-1 block text-sm font-medium text-[var(--gj-text)]">
        {{ t('postEditor.circleSyncLabel') }}
        <span class="font-normal text-[var(--gj-muted)]">{{ t('postEditor.circleSyncMax') }}</span>
      </label>
      <div v-if="selectedCircleNames.length" class="mb-1.5 flex flex-wrap gap-1.5">
        <span
          v-for="(name, idx) in selectedCircleNames"
          :key="selectedCircleIds[idx]"
          class="inline-flex items-center gap-1 rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2.5 py-1 text-xs text-[var(--gj-primary)]"
        >
          {{ name }}
          <button type="button" class="ml-0.5 hover:opacity-70" @click="toggleCircle(selectedCircleIds[idx]!)">
            <i class="fa-solid fa-xmark text-[10px]" />
          </button>
        </span>
      </div>
      <div v-if="myCircles.length > 0" class="relative" data-dropdown="circle" @click.stop>
        <input
          v-model="circleSearch"
          type="text"
          :placeholder="t('postEditor.circleSearch')"
          class="w-full rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] px-3 py-2 text-sm text-[var(--gj-text)] outline-none transition-colors focus:border-[var(--gj-primary)]"
          @focus="openDropdown('circle', $event)"
        >
        <div
          v-if="activeDropdown === 'circle' && filteredCircles.length > 0"
          class="absolute left-0 z-10 max-h-48 w-full overflow-y-auto rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] py-1 shadow-[var(--gj-shadow-lg)]"
          :class="dropdownDropUp ? 'bottom-full mb-1' : 'top-full mt-1'"
        >
          <button
            v-for="circle in filteredCircles"
            :key="circle.id"
            type="button"
            class="flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--gj-hover)]"
            @click="toggleCircle(circle.id)"
          >
            <span :class="selectedCircleIds.includes(circle.id) ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-text)]'">{{ circle.name }}</span>
            <i v-if="selectedCircleIds.includes(circle.id)" class="fa-solid fa-check text-[10px] text-[var(--gj-primary)]" />
          </button>
        </div>
      </div>
      <p v-else class="text-xs text-[var(--gj-muted)]">
        {{ t('postEditor.noCircles') }}
      </p>
    </div>

    <!-- 10. Community rules -->
    <label class="flex items-start gap-2 text-sm text-[var(--gj-text)]">
      <input v-model="agreedToRules" type="checkbox" class="mt-0.5 accent-[var(--gj-primary)]">
      <span>
        {{ t('postEditor.agreeRules') }}
        <a
          :href="`${policyCenterBase}/community-rules`"
          target="_blank"
          class="text-[var(--gj-primary)] hover:underline"
        >{{ t('postEditor.communityRulesLink') }}</a>
      </span>
    </label>

    <!-- 10. Submit -->
    <button
      type="submit"
      :disabled="!canSubmit"
      class="w-full rounded-[var(--gj-radius-md)] bg-[var(--gj-primary)] px-4 py-2.5 text-sm font-medium text-white transition-opacity disabled:opacity-50"
    >
      {{ isSubmitting ? t('postEditor.publishing') : t('postEditor.publish') }}
    </button>
  </form>
</template>

<style scoped>
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.25s ease;
  overflow: hidden;
}

.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  max-height: 0;
  transform: translateY(-8px);
}

.slide-up-enter-to,
.slide-up-leave-from {
  opacity: 1;
  max-height: 600px;
  transform: translateY(0);
}
</style>
