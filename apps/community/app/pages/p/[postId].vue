<script setup lang="ts">
import type { CommunityFeedItem, CommunityPostComment } from '../../utils/community'
import { marked } from 'marked'
import { computed } from 'vue'

import { deleteCommunityPost, fetchBatchCommentReactionStatus, fetchCircleMembership, fetchCommunityFeed, fetchCommunityPost, fetchPostInteractionStatus } from '../../utils/community-api'

definePageMeta({
  layout: 'default',
})

const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const { t } = useCommunityI18n()
const { openPreview, openMediaViewer } = useImagePreview()

const postId = computed(() => String(route.params.postId))

const { data } = await useAsyncData(`community-post-${postId.value}`, () => fetchCommunityPost(
  runtimeConfig.public.gatewayApiBase,
  postId.value,
).catch(() => null))

const auth = useCommunityAuth()

// Plain ref — never use useAsyncData for auth-dependent data.
// SSR has no auth → useAsyncData caches wrong defaults permanently.
const interactions = ref({
  disliked: false,
  favorited: false,
  followed: false,
  hidden: false,
  isAuthor: false,
  liked: false,
  ownedCommentIds: [] as string[],
})

const commentReactions = ref<Record<string, { liked: boolean, disliked: boolean }>>({})

const post = computed(() => data.value)

// Set board context for "create post" button in layout
const boardContext = useCurrentBoardContext()
if (post.value?.board.slug) {
  boardContext.setBoard(post.value.board.slug)
}

const authorAvatarUrl = computed(() => {
  if (!post.value)
    return '/guest.svg'
  const { author, board } = post.value
  if (author.isAnonymous) {
    const icon = board.icon
    if (icon && (icon.startsWith('/') || icon.startsWith('http'))) {
      return icon
    }
    return `/momo.svg`
  }
  return author.avatarUrl ?? null
})

const authorInitial = computed(() => {
  if (!post.value)
    return 'U'
  const name = post.value.author.displayName || post.value.author.username || '?'
  return name.slice(0, 1).toUpperCase()
})
const postMetadata = computed(() => (post.value?.metadata ?? {}) as Record<string, unknown>)

const BOARD_FIELD_MAP: Record<string, Array<{ key: string, labelKey: string }>> = {
  'beware-alerts': [
    { key: 'companyName', labelKey: 'postEditor.fieldCompanyName' },
    { key: 'eventTime', labelKey: 'postEditor.fieldEventTime' },
    { key: 'issueType', labelKey: 'postEditor.fieldIssueType' },
  ],
  'company-reviews': [
    { key: 'companyName', labelKey: 'postEditor.fieldCompanyName' },
    { key: 'workExperience', labelKey: 'postEditor.fieldWorkExp' },
    { key: 'rating', labelKey: 'postEditor.fieldRating' },
  ],
  'interview-job-search': [
    { key: 'companyName', labelKey: 'postEditor.fieldCompanyName' },
    { key: 'interviewRounds', labelKey: 'postEditor.fieldInterviewRounds' },
  ],
  'salary-benefits': [
    { key: 'companyName', labelKey: 'postEditor.fieldCompanyName' },
    { key: 'salaryStructure', labelKey: 'postEditor.fieldSalaryStructure' },
    { key: 'workExperience', labelKey: 'postEditor.fieldWorkExp' },
  ],
  'career-choices': [],
  'workplace-growth': [
    { key: 'workExperience', labelKey: 'postEditor.fieldWorkExp' },
  ],
  'industry-observation': [],
  'qa-help': [],
}

const visibleMetadataFields = computed(() => {
  const slug = post.value?.board.slug ?? ''
  const fields = BOARD_FIELD_MAP[slug] ?? []
  return fields.filter(f => postMetadata.value[f.key] != null && String(postMetadata.value[f.key]).trim() !== '')
})
const contentFormat = computed(() => postMetadata.value.contentFormat as string | undefined)
const isPollPost = computed(() => postMetadata.value.postType === 'poll')

const IMAGE_EXT_RE = /\.(?:jpe?g|png|gif|webp|svg|bmp)(?:\?.*)?$/i
const MARKDOWN_IMAGE_INLINE_RE = /!\[([^\]]*)\]\(([^)]+)\)/g
const MARKDOWN_IMAGE_LINE_RE = /^!\[([^\]]*)\]\(([^)]+)\)$/
const DOUBLE_QUOTE_RE = /"/g
const HTML_TAG_RE = /<(?:p|div|h[1-6]|ul|ol|li|br|blockquote|pre|table|img|a|span|strong|em)\b/i

function isImageUrl(url: string) {
  return IMAGE_EXT_RE.test(url)
}

const postAttachments = computed(() => {
  const raw = postMetadata.value.attachments
  if (!Array.isArray(raw))
    return []
  return raw as { url: string, name?: string, id?: string }[]
})

const contentParagraphs = computed(() => post.value?.content
  .split('\n')
  .map(item => item.trim())
  .filter(Boolean) ?? [])

const processedParagraphs = computed(() => {
  return contentParagraphs.value.map((p) => {
    const imgMatch = MARKDOWN_IMAGE_LINE_RE.exec(p)
    if (imgMatch) {
      const url = imgMatch[2]!
      const name = imgMatch[1] || 'attachment'
      return { type: isImageUrl(url) ? 'image' : 'file', url, name, text: '' }
    }
    return { type: 'text', url: '', name: '', text: p }
  })
})

const renderedHtmlContent = computed(() => {
  if (!post.value?.content)
    return ''
  if (contentFormat.value === 'html' && HTML_TAG_RE.test(post.value.content)) {
    // 内容确实包含 HTML 标签，按 HTML 处理，仅转换残留的 markdown 图片语法
    return post.value.content.replace(MARKDOWN_IMAGE_INLINE_RE, (_, alt: string, url: string) => {
      const safeUrl = url.replace(DOUBLE_QUOTE_RE, '&quot;')
      const safeAlt = alt.replace(DOUBLE_QUOTE_RE, '&quot;')
      return `<img src="${safeUrl}" alt="${safeAlt}" />`
    })
  }
  // markdown 和纯文本统一使用 marked 解析
  return marked.parse(post.value.content) as string
})

const isRichContent = computed(() => !!renderedHtmlContent.value)

// Collect all image URLs for the media viewer
const allPostImages = computed(() => {
  const images: Array<{ url: string }> = []
  // From processed paragraphs
  for (const p of processedParagraphs.value) {
    if (p.type === 'image')
      images.push({ url: p.url })
  }
  // From attachments
  for (const att of postAttachments.value) {
    if (isImageUrl(att.url) && !images.some(i => i.url === att.url)) {
      images.push({ url: att.url })
    }
  }
  return images
})

function openPostImage(url: string) {
  const items = allPostImages.value
  if (items.length > 1) {
    const idx = items.findIndex(i => i.url === url)
    openMediaViewer(items, Math.max(0, idx))
  }
  else {
    openPreview(url)
  }
}

function onContentImageClick(e: MouseEvent) {
  const target = e.target as HTMLElement
  if (target.tagName === 'IMG' && (target as HTMLImageElement).src) {
    openPostImage((target as HTMLImageElement).src)
  }
}

type CommentSort = 'hot' | 'latest' | 'oldest'
const commentSort = ref<CommentSort>('latest')

// Build a map of all comments for parent lookup
const commentMap = computed(() => {
  const map = new Map<string, CommunityPostComment>()
  for (const c of post.value?.comments ?? []) {
    map.set(c.id, c)
  }
  return map
})

// Separate roots and children
const childrenMap = computed(() => {
  const map = new Map<string, CommunityPostComment[]>()
  for (const c of post.value?.comments ?? []) {
    if (c.parentCommentId && commentMap.value.has(c.parentCommentId)) {
      const list = map.get(c.parentCommentId) ?? []
      list.push(c)
      map.set(c.parentCommentId, list)
    }
  }
  return map
})

function countReplies(commentId: string, cMap: Map<string, CommunityPostComment[]>): number {
  const children = cMap.get(commentId) ?? []
  let count = children.length
  for (const child of children) {
    count += countReplies(child.id, cMap)
  }
  return count
}

const sortedRoots = computed(() => {
  const comments = post.value?.comments ?? []
  const roots = comments.filter(c => !c.parentCommentId || !commentMap.value.has(c.parentCommentId))
  const sorted = [...roots]
  if (commentSort.value === 'latest') {
    sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }
  else if (commentSort.value === 'hot') {
    sorted.sort((a, b) => countReplies(b.id, childrenMap.value) - countReplies(a.id, childrenMap.value))
  }
  return sorted
})

const ROOTS_PER_PAGE = 10
const GUEST_COMMENT_LIMIT = 10
const visibleRootCount = ref(ROOTS_PER_PAGE)
const guestCommentCapped = computed(() => !auth.isLoggedIn.value && sortedRoots.value.length > GUEST_COMMENT_LIMIT)
const visibleRoots = computed(() => {
  if (guestCommentCapped.value) {
    return sortedRoots.value.slice(0, GUEST_COMMENT_LIMIT)
  }
  return sortedRoots.value.slice(0, visibleRootCount.value)
})
const hasMoreRoots = computed(() => {
  if (guestCommentCapped.value)
    return false
  return sortedRoots.value.length > visibleRootCount.value
})
const remainingRootCount = computed(() => sortedRoots.value.length - visibleRootCount.value)
const guestRemainingCount = computed(() => sortedRoots.value.length - GUEST_COMMENT_LIMIT)

const publishedLabel = computed(() => {
  if (!post.value?.publishedAt) {
    return t('time.justUpdated')
  }

  const date = new Date(post.value.publishedAt)
  const opts: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }
  if (date.getFullYear() !== new Date().getFullYear()) {
    opts.year = 'numeric'
  }
  return new Intl.DateTimeFormat('zh-CN', opts).format(date)
})

const postUnavailable = computed(() => !post.value)

const relatedPosts = ref<CommunityFeedItem[]>([])

const router = useRouter()

const isAuthor = computed(() => interactions.value.isAuthor)

const deleteConfirmOpen = ref(false)
const deleteSubmitting = ref(false)

async function handleDeletePost() {
  if (deleteSubmitting.value)
    return
  deleteSubmitting.value = true
  try {
    await deleteCommunityPost(runtimeConfig.public.gatewayApiBase, postId.value, auth.anonymousToken.value?.token)
    await router.push('/')
  }
  catch {
    deleteSubmitting.value = false
  }
}

async function handleCommentSubmitted() {
  await refreshNuxtData(`community-post-${postId.value}`)
  // 标记 feed 需要刷新，确保返回列表时评论数是最新的
  const feedRefreshSignal = useState('feed-needs-refresh', () => false)
  feedRefreshSignal.value = true
}

function handleEditPost() {
  router.push(`/posts/edit/${postId.value}`)
}

function handleGoBack() {
  if (window.history.length > 1) {
    router.back()
  }
  else {
    router.push('/')
  }
}

const recentVisits = useCommunityRecentVisits()
const rightSidebar = useRightSidebarCircle()

onMounted(async () => {
  // Fetch interaction status on client — Pinia persist has already
  // restored auth from localStorage by this point.
  if (auth.isLoggedIn.value) {
    try {
      const commentIds = post.value?.comments.map(c => c.id) ?? []
      const [interactionResult, commentReactionResult] = await Promise.all([
        fetchPostInteractionStatus(runtimeConfig.public.gatewayApiBase, postId.value, auth.anonymousToken.value?.token),
        commentIds.length > 0
          ? fetchBatchCommentReactionStatus(runtimeConfig.public.gatewayApiBase, commentIds, auth.anonymousToken.value?.token)
          : Promise.resolve({}),
      ])
      interactions.value = interactionResult
      commentReactions.value = commentReactionResult
    }
    catch {
      // silent — interactions are non-critical
    }
  }

  if (post.value) {
    recentVisits.add({
      boardName: post.value.board.name,
      boardSlug: post.value.board.slug,
      id: post.value.id,
      title: post.value.title,
    })
  }
  if (post.value?.circle) {
    let joined = false
    if (auth.isLoggedIn.value) {
      try {
        const membership = await fetchCircleMembership(runtimeConfig.public.gatewayApiBase, post.value.circle.slug)
        joined = membership.isMember
      }
      catch {
        // ignore — non-critical
      }
    }
    rightSidebar.setCircle(post.value.circle, joined)
  }
  else {
    rightSidebar.setPostDetailNoCircle()
  }

  // Fetch related posts from the same board (non-blocking)
  if (post.value?.board.slug) {
    fetchCommunityFeed(runtimeConfig.public.gatewayApiBase, {
      board: post.value.board.slug,
      limit: 4,
      sort: 'hot',
    }).then((items) => {
      // Exclude current post and take up to 3
      relatedPosts.value = items.filter(item => item.id !== postId.value).slice(0, 3)
    }).catch(() => {
      // silent — related posts are non-critical
    })
  }
})

onBeforeUnmount(() => {
  rightSidebar.clear()
})

useSeoMeta({
  title: () => post.value ? `${post.value.title} · GoodJob.Guide` : 'GoodJob.Guide',
  description: () => post.value?.excerpt ?? '',
  ogTitle: () => post.value ? `${post.value.title} · GoodJob.Guide` : 'GoodJob.Guide',
  ogDescription: () => post.value?.excerpt ?? '',
  ogUrl: () => `https://community.goodjob.guide/p/${postId.value}`,
  ogImage: '/logo.svg',
  ogType: 'article',
  ogSiteName: 'GoodJob.Guide · 职场社区',
  ogLocale: 'zh_CN',
  twitterCard: 'summary',
  twitterTitle: () => post.value ? `${post.value.title} · GoodJob.Guide` : 'GoodJob.Guide',
  twitterDescription: () => post.value?.excerpt ?? '',
  twitterImage: '/logo.svg',
  articlePublishedTime: () => post.value?.publishedAt,
})

useHead({
  link: [{ rel: 'canonical', href: () => `https://community.goodjob.guide/p/${postId.value}` }],
  script: [{
    type: 'application/ld+json',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'DiscussionForumPosting',
      'headline': post.value?.title ?? '',
      'description': post.value?.excerpt ?? '',
      'url': `https://community.goodjob.guide/p/${postId.value}`,
      'datePublished': post.value?.publishedAt,
    }),
  }],
})
</script>

<template>
  <div class="w-full overflow-x-hidden break-words">
    <!-- Post unavailable fallback -->
    <div v-if="postUnavailable" class="flex flex-col items-center justify-center px-4 py-16 text-center">
      <i class="fa-solid fa-circle-exclamation mb-4 text-4xl text-[var(--gj-muted)]" />
      <h1 class="text-lg font-semibold text-[var(--gj-text)]">
        {{ t('postDetail.unavailable') }}
      </h1>
      <p class="mt-2 max-w-sm text-sm text-[var(--gj-muted)]">
        {{ t('postDetail.unavailableDesc') }}
      </p>
      <NuxtLink to="/" class="mt-6 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-6 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90">
        {{ t('postDetail.backToHome') }}
      </NuxtLink>
    </div>

    <article v-else class="px-5 py-4">
      <button
        type="button"
        class="mb-2 inline-flex items-center gap-1 rounded-[var(--gj-radius-sm)] px-2.5 py-2 text-xs text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
        @click="handleGoBack"
      >
        <i class="fa-solid fa-arrow-left text-[10px]" />
        <span>{{ t('postDetail.back') }}</span>
      </button>

      <div class="relative mb-3 flex flex-wrap items-center gap-2 text-xs text-[var(--gj-muted)]">
        <img
          v-if="authorAvatarUrl"
          :src="authorAvatarUrl"
          :alt="post?.author.displayName"
          class="h-6 w-6 shrink-0 rounded-full bg-[var(--gj-chip)] object-cover"
        >
        <span v-else class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--gj-primary)] text-[10px] font-bold text-white">{{ authorInitial }}</span>
        <NuxtLink v-if="post?.author.username" :to="`/u/${post.author.username}`" class="font-semibold text-[var(--gj-text)] hover:underline">
          {{ post.author?.isAnonymous ? 'momo' : post.author.displayName }}
        </NuxtLink>
        <span v-else class="font-semibold text-[var(--gj-text)]">{{ post?.author?.isAnonymous ? 'momo' : post?.author.displayName }}</span>
        <NuxtLink :to="`/s/${post?.board.slug}`" class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1 text-[var(--gj-text)]">
          {{ post?.board.name }}
        </NuxtLink>
        <span>·</span>
        <span>{{ publishedLabel }}</span>
        <div class="ml-auto">
          <PostActions
            :post-id="postId"
            :initial-liked="interactions?.liked"
            :initial-disliked="interactions?.disliked"
            :initial-favorited="interactions?.favorited"
            :initial-followed="interactions?.followed"
            :initial-hidden="interactions?.hidden"
            :like-count="post?.reactionCount ?? 0"
            :dislike-count="post?.dislikeCount ?? 0"
            :comment-count="post?.comments?.length ?? 0"
            :is-author="isAuthor"
            mode="menu-only"
            @edit="handleEditPost"
            @delete="deleteConfirmOpen = true"
          />
        </div>
      </div>

      <h1 class="text-xl font-bold leading-[1.4] text-[var(--gj-text)]">
        {{ post?.title }}
      </h1>

      <div class="mt-4 flex flex-wrap items-center gap-2">
        <NuxtLink
          v-for="industry in post?.industries"
          :key="industry.id"
          :to="`/b/${industry.slug}`"
          class="inline-flex items-center gap-1 rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1 text-xs"
        >
          <i class="fa-solid fa-building text-[10px] opacity-50" />
          {{ industry.name }}
        </NuxtLink>
        <NuxtLink
          v-for="region in post?.regions"
          :key="region.id"
          :to="`/r/${region.slug}`"
          class="inline-flex items-center gap-1 rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1 text-xs"
        >
          <i class="fa-solid fa-location-dot text-[10px] opacity-50" />
          {{ region.name }}
        </NuxtLink>
        <!-- :to="`/t/${tag.slug}`" -->
        <div
          v-for="tag in post?.tags"
          :key="tag.id"
          class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1 text-xs text-[var(--gj-primary)]"
        >
          #{{ tag.name }}
        </div>
      </div>

      <!-- Metadata fields (data-driven by board type) -->
      <div v-if="visibleMetadataFields.length > 0" class="mt-4 flex flex-wrap gap-x-6 gap-y-2 rounded-[var(--gj-radius-sm)] bg-[var(--gj-elevated)] px-4 py-3 text-xs">
        <span v-for="field in visibleMetadataFields" :key="field.key" class="text-[var(--gj-muted)]">
          {{ t(field.labelKey as any) }}：<span class="font-medium text-[var(--gj-text)]">{{ postMetadata[field.key] }}</span>
        </span>
      </div>

      <!-- Poll section -->
      <PollVoteSection v-if="isPollPost" :post-id="postId" />

      <!-- AI Summary (not for community-official board) -->
      <AiSummaryCard v-if="post?.board.slug !== 'community-official'" :post-id="postId" />

      <!-- Rich content (HTML or Markdown) -->
      <div
        v-if="isRichContent && renderedHtmlContent"
        class="post-rich-content mt-6 text-[14px] leading-[1.8] text-[var(--gj-text)] [overflow-wrap:anywhere]"
        @click="onContentImageClick"
        v-html="renderedHtmlContent"
      />
      <!-- Plain text fallback (old posts) -->
      <div v-else class="mt-6 space-y-4 text-[14px] leading-[1.8] text-[var(--gj-text)] [overflow-wrap:anywhere]">
        <template v-for="(item, idx) in processedParagraphs" :key="idx">
          <img
            v-if="item.type === 'image'"
            :src="item.url"
            :alt="item.name"
            class="max-h-96 max-w-full cursor-zoom-in rounded-[var(--gj-radius-sm)]"
            @click="openPostImage(item.url)"
          >
          <a
            v-else-if="item.type === 'file'"
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 rounded-[var(--gj-radius-sm)] bg-[var(--gj-elevated)] px-4 py-3 text-sm text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
            {{ item.name || t('postDetail.downloadAttachment') }}
          </a>
          <p v-else>
            {{ item.text }}
          </p>
        </template>
      </div>

      <!-- Attachments preview -->
      <div v-if="postAttachments.length" class="mt-6 space-y-3">
        <template v-for="(att, idx) in postAttachments" :key="idx">
          <img
            v-if="isImageUrl(att.url)"
            :src="att.url"
            :alt="att.name || 'attachment'"
            class="max-h-96 max-w-full cursor-zoom-in rounded-[var(--gj-radius-sm)]"
            @click="openPostImage(att.url)"
          >
          <a
            v-else
            :href="att.url"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 rounded-[var(--gj-radius-sm)] bg-[var(--gj-elevated)] px-4 py-3 text-sm text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
            {{ att.name || t('postDetail.downloadAttachment') }}
          </a>
        </template>
      </div>

      <div class="relative mt-6 border-t border-[var(--gj-divider)] pt-4">
        <PostActions
          :post-id="postId"
          :initial-liked="interactions?.liked"
          :initial-disliked="interactions?.disliked"
          :initial-favorited="interactions?.favorited"
          :initial-followed="interactions?.followed"
          :initial-hidden="interactions?.hidden"
          :like-count="post?.reactionCount ?? 0"
          :dislike-count="post?.dislikeCount ?? 0"
          :comment-count="post?.comments?.length ?? 0"
          :is-author="isAuthor"
          mode="actions-only"
          @edit="handleEditPost"
          @delete="deleteConfirmOpen = true"
        />
      </div>
    </article>

    <section v-if="!postUnavailable" id="comments" class="border-t border-[var(--gj-divider)] px-4 py-4">
      <div v-if="auth.isLoggedIn.value" class="mb-4">
        <CommentForm :post-id="postId" :board-slug="post?.board.slug" :speaking-mode="post?.board.speakingMode" @submitted="handleCommentSubmitted" />
      </div>
      <div v-else class="mb-4 rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-elevated)] px-4 py-3.5 text-center text-sm text-[var(--gj-muted)]">
        <a :href="`${runtimeConfig.public.authCenterBase}/login?redirect=${encodeURIComponent(`${$route.fullPath}`)}`" class="text-[var(--gj-primary)] hover:underline">
          {{ t('postDetail.loginToComment') }}
        </a>
        {{ t('postDetail.loginSuffix') }}
      </div>

      <div class="mb-3 flex items-center justify-between">
        <h2 class="text-sm font-semibold text-[var(--gj-text)]">
          {{ t('postDetail.commentCount', { count: post?.comments.length ?? 0 }) }}
        </h2>
        <div class="flex items-center gap-1 text-xs">
          <button
            v-for="opt in ([['latest', t('postDetail.sortLatest')], ['hot', t('postDetail.sortHot')], ['oldest', t('postDetail.sortOldest')]] as const)"
            :key="opt[0]"
            type="button"
            class="rounded-[var(--gj-radius-sm)] px-2.5 py-1.5 transition-colors"
            :class="commentSort === opt[0] ? 'bg-[var(--gj-chip)] font-semibold text-[var(--gj-text)]' : 'text-[var(--gj-muted)] hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]'"
            @click="commentSort = opt[0]"
          >
            {{ opt[1] }}
          </button>
        </div>
      </div>

      <div v-if="sortedRoots.length > 0">
        <CommentThread
          :roots="visibleRoots"
          :children-map="childrenMap"
          :comment-map="commentMap"
          :comment-reactions="commentReactions"
          :owned-comment-ids="interactions.ownedCommentIds"
          :post-id="postId"
          :board-slug="post?.board.slug"
          :speaking-mode="post?.board.speakingMode"
          @submitted="handleCommentSubmitted"
        />
        <!-- Guest login prompt -->
        <div v-if="guestCommentCapped" class="py-4 text-center">
          <a
            :href="`${runtimeConfig.public.authCenterBase}/login?redirect=${encodeURIComponent(`${$route.fullPath}`)}`"
            class="text-sm text-[var(--gj-primary)] hover:underline"
          >
            {{ t('postDetail.loginToSeeMore', { count: guestRemainingCount }) }}
          </a>
        </div>
        <!-- Load more for logged-in users -->
        <div v-else-if="hasMoreRoots" class="py-3 text-center">
          <button
            type="button"
            class="text-sm text-[var(--gj-primary)] hover:underline"
            @click="visibleRootCount += ROOTS_PER_PAGE"
          >
            {{ t('postDetail.loadMoreComments', { count: remainingRootCount }) }}
          </button>
        </div>
      </div>

      <p
        v-else
        class="py-4 text-center text-sm text-[var(--gj-muted)]"
      >
        {{ t('postDetail.noComments') }}
      </p>
    </section>

    <!-- Related posts from the same board -->
    <section v-if="!postUnavailable && relatedPosts.length > 0" class="border-t border-[var(--gj-divider)] bg-[var(--gj-elevated)] px-5 py-5">
      <h2 class="mb-3 text-[13px] font-semibold text-[var(--gj-text)]">
        {{ t('postDetail.relatedPosts') }}
      </h2>
      <div class="space-y-2">
        <NuxtLink
          v-for="related in relatedPosts"
          :key="related.id"
          :to="`/p/${related.id}`"
          class="block rounded-[var(--gj-radius-sm)] px-3 py-2.5 transition-colors hover:bg-[var(--gj-hover)]"
        >
          <p class="line-clamp-1 text-sm font-medium text-[var(--gj-text)]">
            {{ related.title }}
          </p>
          <div class="mt-1 flex items-center gap-3 text-xs text-[var(--gj-muted)]">
            <span>{{ related.author.isAnonymous ? 'momo' : related.author.displayName }}</span>
            <span v-if="related.commentCount > 0">
              <i class="fa-regular fa-comment mr-0.5" />{{ related.commentCount }}
            </span>
            <span v-if="related.reactionCount > 0">
              <i class="fa-regular fa-thumbs-up mr-0.5" />{{ related.reactionCount }}
            </span>
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- Delete Confirmation Dialog -->
    <Teleport to="body">
      <Transition name="scale">
        <div v-if="deleteConfirmOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-[var(--gj-mask)]" @click.self="deleteConfirmOpen = false">
          <div class="mx-4 w-full max-w-sm rounded-[var(--gj-radius-lg)] border border-[var(--gj-border)] bg-[var(--gj-panel)] p-6 shadow-[var(--gj-shadow-lg)]">
            <h3 class="mb-2 text-base font-semibold text-[var(--gj-text)]">
              {{ t('postDetail.deleteTitle') }}
            </h3>
            <p class="mb-4 text-sm text-[var(--gj-muted)]">
              {{ t('postDetail.deleteDesc') }}
            </p>
            <div class="flex justify-end gap-2">
              <button type="button" class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-4 py-2 text-sm text-[var(--gj-text)]" @click="deleteConfirmOpen = false">
                {{ t('common.cancel') }}
              </button>
              <button
                type="button"
                class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-danger)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                :disabled="deleteSubmitting"
                @click="handleDeletePost"
              >
                {{ deleteSubmitting ? t('postDetail.deleting') : t('postDetail.confirmDelete') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <ImagePreview />
  </div>
</template>

<style>
.post-rich-content h2 {
  font-size: 1.25em;
  font-weight: 700;
  margin: 0.75em 0 0.5em;
}

.post-rich-content h3 {
  font-size: 1.1em;
  font-weight: 600;
  margin: 0.75em 0 0.5em;
}

.post-rich-content p {
  margin: 0.5em 0;
}

.post-rich-content ul,
.post-rich-content ol {
  padding-left: 1.5em;
  margin: 0.5em 0;
}

.post-rich-content li {
  margin: 0.25em 0;
}

.post-rich-content blockquote {
  border-left: 3px solid var(--gj-border);
  padding-left: 1em;
  margin: 0.5em 0;
  color: var(--gj-muted);
}

.post-rich-content pre {
  background: var(--gj-elevated, #f5f5f5);
  border-radius: 8px;
  padding: 0.75em 1em;
  margin: 0.5em 0;
  overflow-x: auto;
  font-size: 0.9em;
}

.post-rich-content code {
  background: var(--gj-chip, #eee);
  border-radius: 4px;
  padding: 0.15em 0.3em;
  font-size: 0.9em;
}

.post-rich-content pre code {
  background: none;
  padding: 0;
}

.post-rich-content img {
  max-width: 100%;
  border-radius: 8px;
  margin: 0.5em 0;
  cursor: zoom-in;
}

.post-rich-content a {
  color: var(--gj-primary);
  text-decoration: underline;
}

.post-rich-content table {
  border-collapse: collapse;
  width: 100%;
  margin: 0.5em 0;
  display: block;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.post-rich-content th,
.post-rich-content td {
  border: 1px solid var(--gj-border);
  padding: 0.5em 0.75em;
  text-align: left;
  vertical-align: top;
  min-width: 80px;
}

.post-rich-content th {
  background: var(--gj-elevated, #f5f5f5);
  font-weight: 600;
}

.post-rich-content td > p,
.post-rich-content th > p {
  margin: 0;
}
</style>
