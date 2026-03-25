<script setup lang="ts">
import type { CommunityPostComment } from '../utils/community'
import { deleteCommunityComment, submitReport, toggleCommentDislike, toggleCommentLike } from '../utils/community-api'

const props = defineProps<{
  childrenMap: Map<string, CommunityPostComment[]>
  commentMap: Map<string, CommunityPostComment>
  commentReactions?: Record<string, { liked: boolean, disliked: boolean }>
  ownedCommentIds?: string[]
  postId: string
  boardSlug?: string
  speakingMode?: 'anonymous' | 'public'
  roots: CommunityPostComment[]
}>()

const emit = defineEmits<{
  submitted: []
}>()

const { t } = useCommunityI18n()
const { openPreview } = useImagePreview()

const CHILDREN_PER_PAGE = 10

const COMMENT_TEXT_LIMIT = 200

const commentSort = ref('latest')

const replyingTo = ref<string | null>(null)
const childVisibleCount = ref<Record<string, number>>({})
const collapsedRoots = ref<Set<string>>(new Set())
const expandedComments = ref<Set<string>>(new Set())

function collectDescendantsDFS(
  parentId: string,
  cMap: Map<string, CommunityPostComment[]>,
  result: CommunityPostComment[],
): void {
  const children = cMap.get(parentId)
  if (!children)
    return
  const sorted = children.toSorted((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  for (const child of sorted) {
    result.push(child)
    collectDescendantsDFS(child.id, cMap, result)
  }
}

const rootDescendantsMap = computed(() => {
  const map = new Map<string, CommunityPostComment[]>()
  for (const root of props.roots) {
    const descendants: CommunityPostComment[] = []
    collectDescendantsDFS(root.id, props.childrenMap, descendants)
    map.set(root.id, descendants)
  }
  return map
})

function getVisibleChildren(rootId: string): CommunityPostComment[] {
  const all = rootDescendantsMap.value.get(rootId) ?? []
  const limit = childVisibleCount.value[rootId] ?? CHILDREN_PER_PAGE
  return all.slice(0, limit)
}

function getTotalChildCount(rootId: string): number {
  return rootDescendantsMap.value.get(rootId)?.length ?? 0
}

function getHiddenChildCount(rootId: string): number {
  const total = getTotalChildCount(rootId)
  const visible = childVisibleCount.value[rootId] ?? CHILDREN_PER_PAGE
  return Math.max(0, total - visible)
}

function showMoreChildren(rootId: string) {
  const current = childVisibleCount.value[rootId] ?? CHILDREN_PER_PAGE
  childVisibleCount.value = { ...childVisibleCount.value, [rootId]: current + CHILDREN_PER_PAGE }
}

function expandChildren(rootId: string) {
  const next = new Set(collapsedRoots.value)
  next.delete(rootId)
  collapsedRoots.value = next
}

function collapseChildren(rootId: string) {
  const next = new Set(collapsedRoots.value)
  next.add(rootId)
  collapsedRoots.value = next
  // Reset visible count so re-expand starts from first page
  const { [rootId]: _, ...rest } = childVisibleCount.value
  childVisibleCount.value = rest
}

function toggleCollapse(rootId: string) {
  if (collapsedRoots.value.has(rootId)) {
    expandChildren(rootId)
  }
  else {
    collapseChildren(rootId)
  }
}

// Only show "回复 xxx" for 3rd+ level (parent also has parentCommentId)
function isThirdLevelOrDeeper(comment: CommunityPostComment): boolean {
  if (!comment.parentCommentId)
    return false
  const parent = props.commentMap.get(comment.parentCommentId)
  return !!parent?.parentCommentId
}

interface ThreadItem {
  comment: CommunityPostComment
  indent: boolean
  showReplyTo: boolean
}

interface Thread {
  hasMoreChildren: boolean
  hiddenChildCount: number
  isCollapsed: boolean
  items: ThreadItem[]
  root: CommunityPostComment
  totalChildCount: number
}

const sortedRoots = computed(() => {
  const copy = [...props.roots]
  if (commentSort.value === 'hot') {
    return copy.sort((a, b) => (b.reactionCount ?? 0) - (a.reactionCount ?? 0))
  }
  // 'latest' — newest first
  return copy.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
})

const threads = computed<Thread[]>(() => {
  return sortedRoots.value.map((root) => {
    const isCollapsed = collapsedRoots.value.has(root.id)
    const totalChildCount = getTotalChildCount(root.id)
    const visibleChildren = isCollapsed ? [] : getVisibleChildren(root.id)
    const hiddenChildCount = isCollapsed ? totalChildCount : getHiddenChildCount(root.id)

    const items: ThreadItem[] = [
      { comment: root, indent: false, showReplyTo: false },
      ...visibleChildren.map(child => ({
        comment: child,
        indent: true,
        showReplyTo: isThirdLevelOrDeeper(child),
      })),
    ]

    return {
      hasMoreChildren: hiddenChildCount > 0,
      hiddenChildCount,
      isCollapsed,
      items,
      root,
      totalChildCount,
    }
  })
})

function toggleReply(commentId: string) {
  replyingTo.value = replyingTo.value === commentId ? null : commentId
}

function handleSubmitted() {
  replyingTo.value = null
  emit('submitted')
}

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000

function isRecentComment(dateStr: string): boolean {
  return Date.now() - new Date(dateStr).getTime() < THREE_DAYS_MS
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  const diffHour = Math.floor(diffMs / 3600000)
  const diffDay = Math.floor(diffMs / 86400000)
  if (diffMin < 1)
    return t('time.justNow')
  if (diffMin < 60)
    return t('time.minutesAgo', { n: diffMin })
  if (diffHour < 24)
    return t('time.hoursAgo', { n: diffHour })
  if (diffDay < 7)
    return t('time.daysAgo', { n: diffDay })
  if (date.getFullYear() === now.getFullYear()) {
    return t('time.monthDay', { month: date.getMonth() + 1, day: date.getDate() })
  }
  return t('time.yearMonthDay', { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() })
}

function getAvatarUrl(author: CommunityPostComment['author']): string | null {
  if (author.isAnonymous)
    return '/momo.svg'
  return author.avatarUrl ?? null
}

function getAvatarInitial(author: CommunityPostComment['author']): string {
  const name = author.displayName || author.username || '?'
  return name.slice(0, 1).toUpperCase()
}

const IMG_PATTERN = /\[img:(.*?)\]/g
const IMG_STRIP_PATTERN = /\[img:.*?\]/g

interface CommentContentPart {
  type: 'image' | 'text'
  value: string
}

function parseCommentContent(raw: string): CommentContentPart[] {
  const parts: CommentContentPart[] = []
  let lastIndex = 0
  IMG_PATTERN.lastIndex = 0
  let match = IMG_PATTERN.exec(raw)
  while (match !== null) {
    if (match.index > lastIndex) {
      const text = raw.slice(lastIndex, match.index).trim()
      if (text) {
        parts.push({ type: 'text', value: text })
      }
    }
    parts.push({ type: 'image', value: match[1]! })
    lastIndex = match.index + match[0].length
    match = IMG_PATTERN.exec(raw)
  }

  if (lastIndex < raw.length) {
    const text = raw.slice(lastIndex).trim()
    if (text) {
      parts.push({ type: 'text', value: text })
    }
  }

  return parts.length > 0 ? parts : [{ type: 'text', value: raw }]
}

function getParentExcerpt(comment: CommunityPostComment): string | null {
  if (!comment.parentCommentId)
    return null
  const parent = props.commentMap.get(comment.parentCommentId)
  if (!parent)
    return null
  const text = parent.content.replace(IMG_STRIP_PATTERN, '').trim()
  return text.length > 30 ? `${text.slice(0, 30)}…` : text
}

function getParentAuthorName(comment: CommunityPostComment): string | null {
  if (!comment.parentCommentId)
    return null
  const parent = props.commentMap.get(comment.parentCommentId)
  return parent?.author.displayName ?? null
}

function isCommentLong(content: string): boolean {
  const textOnly = content.replace(IMG_STRIP_PATTERN, '').trim()
  return textOnly.length > COMMENT_TEXT_LIMIT
}

function toggleExpand(commentId: string) {
  const next = new Set(expandedComments.value)
  if (next.has(commentId))
    next.delete(commentId)
  else
    next.add(commentId)
  expandedComments.value = next
}

const auth = useCommunityAuth()
const runtimeConfig = useRuntimeConfig()

function requireLogin(): boolean {
  return auth.requireLogin()
}

function isCommentAuthor(comment: CommunityPostComment): boolean {
  if (!auth.isLoggedIn.value)
    return false
  // Use backend-provided owned comment IDs (supports both public and anonymous)
  if (props.ownedCommentIds?.includes(comment.id))
    return true
  // Public comments: compare userId
  if (comment.author.userId)
    return String(auth.user.value?.id) === comment.author.userId
  // Anonymous comments: compare anonymousIdentityId
  if (comment.anonymousIdentityId && auth.anonymousToken.value?.identityId)
    return comment.anonymousIdentityId === auth.anonymousToken.value.identityId
  return false
}

const deletingCommentId = ref<string | null>(null)
const deleteConfirmId = ref<string | null>(null)
const likedComments = ref<Set<string>>(new Set())
const dislikedComments = ref<Set<string>>(new Set())

// Initialize liked/disliked state from parent-provided reaction data
watch(() => props.commentReactions, (reactions) => {
  if (!reactions)
    return
  const liked = new Set<string>()
  const disliked = new Set<string>()
  for (const [id, status] of Object.entries(reactions)) {
    if (status.liked)
      liked.add(id)
    if (status.disliked)
      disliked.add(id)
  }
  likedComments.value = liked
  dislikedComments.value = disliked
}, { immediate: true })
const likingCommentId = ref<string | null>(null)
const dislikingCommentId = ref<string | null>(null)
const localLikeCounts = ref<Record<string, number>>({})
const localDislikeCounts = ref<Record<string, number>>({})

// Report
const reportTargetId = ref<string | null>(null)
const reportReason = ref('')
const reportSubmitting = ref(false)

function openReport(commentId: string) {
  if (!requireLogin())
    return
  reportTargetId.value = commentId
  reportReason.value = ''
}

async function handleSubmitReport() {
  if (!reportTargetId.value || !reportReason.value.trim() || reportSubmitting.value)
    return
  reportSubmitting.value = true
  try {
    await submitReport(runtimeConfig.public.gatewayApiBase, {
      targetType: 'comment',
      targetId: reportTargetId.value,
      reason: reportReason.value.trim(),
    })
    reportTargetId.value = null
  }
  catch {
    // silently fail
  }
  finally {
    reportSubmitting.value = false
  }
}

function getLikeCount(comment: CommunityPostComment): number {
  return localLikeCounts.value[comment.id] ?? comment.reactionCount ?? 0
}

function getDislikeCount(comment: CommunityPostComment): number {
  return localDislikeCounts.value[comment.id] ?? comment.dislikeCount ?? 0
}

async function handleToggleLike(comment: CommunityPostComment) {
  if (!requireLogin() || likingCommentId.value || dislikingCommentId.value)
    return
  likingCommentId.value = comment.id
  const wasLiked = likedComments.value.has(comment.id)
  const wasDisliked = dislikedComments.value.has(comment.id)
  const prevLikeCount = getLikeCount(comment)
  const prevDislikeCount = getDislikeCount(comment)

  // 乐观更新图标
  const nextLiked = new Set(likedComments.value)
  const nextDisliked = new Set(dislikedComments.value)
  if (wasLiked) {
    nextLiked.delete(comment.id)
  }
  else {
    nextLiked.add(comment.id)
    if (wasDisliked) {
      nextDisliked.delete(comment.id)
    }
  }
  likedComments.value = nextLiked
  dislikedComments.value = nextDisliked

  try {
    const result = await toggleCommentLike(runtimeConfig.public.gatewayApiBase, comment.id, auth.anonymousToken.value?.token)
    const updated = new Set(likedComments.value)
    if (result.reacted) {
      updated.add(comment.id)
      const updatedDisliked = new Set(dislikedComments.value)
      updatedDisliked.delete(comment.id)
      dislikedComments.value = updatedDisliked
    }
    else {
      updated.delete(comment.id)
    }
    likedComments.value = updated
    // 使用服务端返回的真实计数
    localLikeCounts.value = { ...localLikeCounts.value, [comment.id]: Number(result.likeCount) || 0 }
    localDislikeCounts.value = { ...localDislikeCounts.value, [comment.id]: Number(result.dislikeCount) || 0 }
  }
  catch {
    const reverted = new Set(likedComments.value)
    const revertedDisliked = new Set(dislikedComments.value)
    if (wasLiked)
      reverted.add(comment.id)
    else reverted.delete(comment.id)
    if (wasDisliked)
      revertedDisliked.add(comment.id)
    else revertedDisliked.delete(comment.id)
    likedComments.value = reverted
    dislikedComments.value = revertedDisliked
    localLikeCounts.value = { ...localLikeCounts.value, [comment.id]: prevLikeCount }
    localDislikeCounts.value = { ...localDislikeCounts.value, [comment.id]: prevDislikeCount }
  }
  finally {
    likingCommentId.value = null
  }
}

async function handleToggleDislike(comment: CommunityPostComment) {
  if (!requireLogin() || dislikingCommentId.value || likingCommentId.value)
    return
  dislikingCommentId.value = comment.id
  const wasLiked = likedComments.value.has(comment.id)
  const wasDisliked = dislikedComments.value.has(comment.id)
  const prevLikeCount = getLikeCount(comment)
  const prevDislikeCount = getDislikeCount(comment)

  // 乐观更新图标
  const nextDisliked = new Set(dislikedComments.value)
  const nextLiked = new Set(likedComments.value)
  if (wasDisliked) {
    nextDisliked.delete(comment.id)
  }
  else {
    nextDisliked.add(comment.id)
    if (wasLiked) {
      nextLiked.delete(comment.id)
    }
  }
  dislikedComments.value = nextDisliked
  likedComments.value = nextLiked

  try {
    const result = await toggleCommentDislike(runtimeConfig.public.gatewayApiBase, comment.id, auth.anonymousToken.value?.token)
    const updated = new Set(dislikedComments.value)
    if (result.reacted) {
      updated.add(comment.id)
      const updatedLiked = new Set(likedComments.value)
      updatedLiked.delete(comment.id)
      likedComments.value = updatedLiked
    }
    else {
      updated.delete(comment.id)
    }
    dislikedComments.value = updated
    // 使用服务端返回的真实计数
    localLikeCounts.value = { ...localLikeCounts.value, [comment.id]: Number(result.likeCount) || 0 }
    localDislikeCounts.value = { ...localDislikeCounts.value, [comment.id]: Number(result.dislikeCount) || 0 }
  }
  catch {
    const reverted = new Set(dislikedComments.value)
    const revertedLiked = new Set(likedComments.value)
    if (wasDisliked)
      reverted.add(comment.id)
    else reverted.delete(comment.id)
    if (wasLiked)
      revertedLiked.add(comment.id)
    else revertedLiked.delete(comment.id)
    dislikedComments.value = reverted
    likedComments.value = revertedLiked
    localLikeCounts.value = { ...localLikeCounts.value, [comment.id]: prevLikeCount }
    localDislikeCounts.value = { ...localDislikeCounts.value, [comment.id]: prevDislikeCount }
  }
  finally {
    dislikingCommentId.value = null
  }
}

async function handleDeleteComment(commentId: string) {
  if (deletingCommentId.value)
    return
  deletingCommentId.value = commentId
  try {
    await deleteCommunityComment(runtimeConfig.public.gatewayApiBase, commentId, auth.anonymousToken.value?.token)
    deleteConfirmId.value = null
    emit('submitted')
  }
  catch {
    // silently fail
  }
  finally {
    deletingCommentId.value = null
  }
}
</script>

<template>
  <div class="mb-2">
    <GjTabs
      v-model="commentSort"
      :tabs="[
        { label: '最新', value: 'latest' },
        { label: '最热', value: 'hot' },
      ]"
    />
  </div>
  <div v-for="thread in threads" :key="thread.root.id">
    <!-- Root comment (not indented) -->
    <div class="border-b border-[var(--gj-divider)]">
      <div class="py-3">
        <div class="flex items-center gap-1.5 text-xs text-[var(--gj-muted)]">
          <img v-if="getAvatarUrl(thread.root.author)" :src="getAvatarUrl(thread.root.author)!" :alt="thread.root.author.displayName" class="h-6 w-6 shrink-0 rounded-full object-cover">
          <span v-else class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--gj-primary)] text-[10px] font-bold text-white">{{ getAvatarInitial(thread.root.author) }}</span>
          <NuxtLink
            v-if="thread.root.author.username"
            :to="`/u/${thread.root.author.username}`"
            class="font-semibold text-[var(--gj-text)] hover:underline"
          >
            {{ thread.root.author?.isAnonymous ? 'momo' : thread.root.author.displayName }}
          </NuxtLink>
          <span v-else class="font-semibold text-[var(--gj-text)]">{{ thread.root.author?.isAnonymous ? 'momo' : thread.root.author.displayName }}</span>
          <span v-if="thread.root.speakingMode === 'anonymous'" class="text-[var(--gj-muted)]">{{ t('common.anonymous') }}</span>
          <span>·</span>
          <span :class="isRecentComment(thread.root.createdAt) ? 'font-semibold text-[var(--gj-primary)]' : ''">{{ formatTime(thread.root.createdAt) }}</span>
        </div>

        <div
          class="mt-1 text-[14px] leading-6 text-[var(--gj-text)]"
          :class="{ 'max-h-[7.5rem] overflow-hidden': isCommentLong(thread.root.content) && !expandedComments.has(thread.root.id) }"
        >
          <template v-for="(part, pi) in parseCommentContent(thread.root.content)" :key="pi">
            <p v-if="part.type === 'text'">
              {{ part.value }}
            </p>
            <img v-else :src="part.value" alt="comment image" class="mt-1 max-h-48 cursor-zoom-in rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)]" @click="openPreview(part.value)">
          </template>
        </div>
        <button
          v-if="isCommentLong(thread.root.content)"
          type="button"
          class="mt-0.5 text-xs text-[var(--gj-primary)] hover:underline"
          @click="toggleExpand(thread.root.id)"
        >
          {{ expandedComments.has(thread.root.id) ? t('commentThread.collapse') : t('commentThread.expand') }}
        </button>

        <div class="mt-1 flex items-center gap-1">
          <button
            type="button"
            class="flex items-center gap-1 rounded-[var(--gj-radius-sm)] px-1.5 py-[3px] text-xs transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
            :class="likedComments.has(thread.root.id) ? 'text-[var(--gj-primary)]' : 'text-[var(--gj-muted)]'"
            @click="handleToggleLike(thread.root)"
          >
            <i class="fa-solid fa-arrow-up text-[10px]" />
            <span>{{ getLikeCount(thread.root) }}</span>
          </button>
          <button
            type="button"
            class="flex items-center gap-1 rounded-[var(--gj-radius-sm)] px-1.5 py-[3px] text-xs transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
            :class="dislikedComments.has(thread.root.id) ? 'text-[var(--gj-danger)]' : 'text-[var(--gj-muted)]'"
            @click="handleToggleDislike(thread.root)"
          >
            <i class="fa-solid fa-arrow-down text-[10px]" />
            <span>{{ getDislikeCount(thread.root) }}</span>
          </button>
          <button
            type="button"
            class="rounded-[var(--gj-radius-sm)] px-2 py-1.5 text-xs text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
            @click="requireLogin() && toggleReply(thread.root.id)"
          >
            {{ t('commentThread.reply') }}
          </button>
          <button
            type="button"
            class="rounded-[var(--gj-radius-sm)] px-2 py-1.5 text-xs text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-danger)]"
            @click="openReport(thread.root.id)"
          >
            {{ t('commentThread.report') }}
          </button>
          <template v-if="isCommentAuthor(thread.root)">
            <button
              v-if="deleteConfirmId !== thread.root.id"
              type="button"
              class="text-xs text-[var(--gj-muted)] hover:text-[var(--gj-danger)]"
              @click="deleteConfirmId = thread.root.id"
            >
              {{ t('commentThread.delete') }}
            </button>
            <span v-else class="flex items-center gap-1.5 text-xs">
              <span class="text-[var(--gj-danger)]">{{ t('commentThread.confirmDelete') }}</span>
              <button
                type="button"
                class="font-medium text-[var(--gj-danger)] hover:underline"
                :disabled="deletingCommentId === thread.root.id"
                @click="handleDeleteComment(thread.root.id)"
              >
                {{ deletingCommentId === thread.root.id ? t('commentThread.deleting') : t('commentThread.confirming') }}
              </button>
              <button
                type="button"
                class="text-[var(--gj-muted)] hover:text-[var(--gj-text)]"
                @click="deleteConfirmId = null"
              >
                {{ t('common.cancel') }}
              </button>
            </span>
          </template>
        </div>

        <!-- Inline reply form for root -->
        <div v-if="replyingTo === thread.root.id" class="mt-2">
          <CommentForm
            :post-id="postId"
            :parent-comment-id="thread.root.id"
            :board-slug="boardSlug"
            :speaking-mode="speakingMode"
            :placeholder="t('commentThread.replyPlaceholder', { name: thread.root.author.displayName })"
            @submitted="handleSubmitted"
          />
        </div>
      </div>
    </div>

    <!-- Children area with indent guide -->
    <div v-if="thread.totalChildCount > 0" class="ml-4 flex sm:ml-8">
      <div class="comment-indent-guide" @click="toggleCollapse(thread.root.id)" />
      <div class="min-w-0 flex-1 pl-3">
        <template v-if="!thread.isCollapsed">
          <div
            v-for="item in thread.items.filter(i => i.indent)"
            :key="item.comment.id"
            class="border-b border-[var(--gj-divider)]"
          >
            <div class="py-2.5">
              <div class="flex items-center gap-2 text-xs text-[var(--gj-muted)]">
                <img v-if="getAvatarUrl(item.comment.author)" :src="getAvatarUrl(item.comment.author)!" :alt="item.comment.author.displayName" class="h-6 w-6 shrink-0 rounded-full object-cover">
                <span v-else class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--gj-primary)] text-[10px] font-bold text-white">{{ getAvatarInitial(item.comment.author) }}</span>
                <NuxtLink
                  v-if="item.comment.author.username"
                  :to="`/u/${item.comment.author.username}`"
                  class="font-semibold text-[var(--gj-text)] hover:underline"
                >
                  {{ item.comment.author?.isAnonymous ? 'momo' : item.comment.author.displayName }}
                </NuxtLink>
                <span v-else class="font-semibold text-[var(--gj-text)]">{{ item.comment.author?.isAnonymous ? 'momo' : item.comment.author.displayName }}</span>
                <span v-if="item.comment.speakingMode === 'anonymous'" class="text-[var(--gj-muted)]">{{ t('common.anonymous') }}</span>
                <span>·</span>
                <span :class="isRecentComment(item.comment.createdAt) ? 'font-semibold text-[var(--gj-primary)]' : ''">{{ formatTime(item.comment.createdAt) }}</span>
              </div>

              <!-- Reply-to context for 3rd+ level comments only -->
              <div v-if="item.showReplyTo && getParentAuthorName(item.comment)" class="mt-1 text-xs text-[var(--gj-muted)]">
                <span>{{ t('commentThread.reply') }}</span>
                <span class="font-medium text-[var(--gj-text)]"> {{ getParentAuthorName(item.comment) }}</span>
                <template v-if="getParentExcerpt(item.comment)">
                  <span>："{{ getParentExcerpt(item.comment) }}"</span>
                </template>
              </div>

              <div
                class="mt-1 text-[14px] leading-6 text-[var(--gj-text)]"
                :class="{ 'max-h-[7.5rem] overflow-hidden': isCommentLong(item.comment.content) && !expandedComments.has(item.comment.id) }"
              >
                <template v-for="(part, pi) in parseCommentContent(item.comment.content)" :key="pi">
                  <p v-if="part.type === 'text'">
                    {{ part.value }}
                  </p>
                  <img v-else :src="part.value" alt="comment image" class="mt-1 max-h-48 cursor-zoom-in rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)]" @click="openPreview(part.value)">
                </template>
              </div>
              <button
                v-if="isCommentLong(item.comment.content)"
                type="button"
                class="mt-0.5 text-xs text-[var(--gj-primary)] hover:underline"
                @click="toggleExpand(item.comment.id)"
              >
                {{ expandedComments.has(item.comment.id) ? t('commentThread.collapse') : t('commentThread.expand') }}
              </button>

              <div class="mt-1 flex items-center gap-1">
                <button
                  type="button"
                  class="flex items-center gap-1 rounded-[var(--gj-radius-sm)] px-1.5 py-[3px] text-xs transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
                  :class="likedComments.has(item.comment.id) ? 'text-[var(--gj-primary)]' : 'text-[var(--gj-muted)]'"
                  @click="handleToggleLike(item.comment)"
                >
                  <i class="fa-solid fa-arrow-up text-[10px]" />
                  <span>{{ getLikeCount(item.comment) }}</span>
                </button>
                <button
                  type="button"
                  class="flex items-center gap-1 rounded-[var(--gj-radius-sm)] px-1.5 py-[3px] text-xs transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
                  :class="dislikedComments.has(item.comment.id) ? 'text-[var(--gj-danger)]' : 'text-[var(--gj-muted)]'"
                  @click="handleToggleDislike(item.comment)"
                >
                  <i class="fa-solid fa-arrow-down text-[10px]" />
                  <span>{{ getDislikeCount(item.comment) }}</span>
                </button>
                <button
                  type="button"
                  class="rounded-[var(--gj-radius-sm)] px-2 py-1.5 text-xs text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
                  @click="requireLogin() && toggleReply(item.comment.id)"
                >
                  {{ t('commentThread.reply') }}
                </button>
                <button
                  type="button"
                  class="rounded-[var(--gj-radius-sm)] px-2 py-1.5 text-xs text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-danger)]"
                  @click="openReport(item.comment.id)"
                >
                  {{ t('commentThread.report') }}
                </button>
                <template v-if="isCommentAuthor(item.comment)">
                  <button
                    v-if="deleteConfirmId !== item.comment.id"
                    type="button"
                    class="text-xs text-[var(--gj-muted)] hover:text-[var(--gj-danger)]"
                    @click="deleteConfirmId = item.comment.id"
                  >
                    {{ t('commentThread.delete') }}
                  </button>
                  <span v-else class="flex items-center gap-1.5 text-xs">
                    <span class="text-[var(--gj-danger)]">{{ t('commentThread.confirmDelete') }}</span>
                    <button
                      type="button"
                      class="font-medium text-[var(--gj-danger)] hover:underline"
                      :disabled="deletingCommentId === item.comment.id"
                      @click="handleDeleteComment(item.comment.id)"
                    >
                      {{ deletingCommentId === item.comment.id ? t('commentThread.deleting') : t('commentThread.confirming') }}
                    </button>
                    <button
                      type="button"
                      class="text-[var(--gj-muted)] hover:text-[var(--gj-text)]"
                      @click="deleteConfirmId = null"
                    >
                      {{ t('common.cancel') }}
                    </button>
                  </span>
                </template>
              </div>

              <!-- Inline reply form -->
              <div v-if="replyingTo === item.comment.id" class="mt-2">
                <CommentForm
                  :post-id="postId"
                  :parent-comment-id="item.comment.id"
                  :board-slug="boardSlug"
                  :speaking-mode="speakingMode"
                  :placeholder="t('commentThread.replyPlaceholder', { name: item.comment.author.displayName })"
                  @submitted="handleSubmitted"
                />
              </div>
            </div>
          </div>
        </template>

        <!-- Thread child controls -->
        <div v-if="thread.isCollapsed" class="py-2">
          <button
            type="button"
            class="text-xs font-semibold text-[var(--gj-primary)] hover:underline"
            @click="expandChildren(thread.root.id)"
          >
            {{ t('commentThread.expandReplies', { count: thread.totalChildCount }) }}
          </button>
        </div>
        <div v-else class="flex items-center gap-3 py-2">
          <button
            v-if="thread.hasMoreChildren"
            type="button"
            class="text-xs font-semibold text-[var(--gj-primary)] hover:underline"
            @click="showMoreChildren(thread.root.id)"
          >
            {{ t('commentThread.expandMore', { count: thread.hiddenChildCount }) }}
          </button>
          <button
            type="button"
            class="text-xs text-[var(--gj-muted)] hover:text-[var(--gj-text)]"
            @click="collapseChildren(thread.root.id)"
          >
            {{ t('commentThread.collapseReplies') }}
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Report Dialog -->
  <Teleport to="body">
    <Transition name="scale">
      <div v-if="reportTargetId" class="fixed inset-0 z-50 flex items-center justify-center bg-[var(--gj-mask)]" @click.self="reportTargetId = null">
        <div class="mx-4 w-full max-w-md rounded-[var(--gj-radius-lg)] border border-[var(--gj-border)] bg-[var(--gj-panel)] p-6 shadow-[var(--gj-shadow-lg)]">
          <h3 class="mb-4 text-base font-semibold text-[var(--gj-text)]">
            {{ t('commentThread.reportTitle') }}
          </h3>
          <textarea
            v-model="reportReason"
            class="w-full rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-elevated)] px-3 py-2.5 text-base text-[var(--gj-text)] outline-none placeholder:text-[var(--gj-muted)] sm:text-sm"
            rows="4"
            :placeholder="t('commentThread.reportPlaceholder')"
            maxlength="1000"
          />
          <div class="mt-4 flex justify-end gap-2">
            <button type="button" class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-4 py-2 text-sm text-[var(--gj-text)]" @click="reportTargetId = null">
              {{ t('common.cancel') }}
            </button>
            <button
              type="button"
              class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-danger)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              :disabled="reportReason.trim().length < 2 || reportSubmitting"
              @click="handleSubmitReport"
            >
              {{ reportSubmitting ? t('commentThread.reportSubmitting') : t('commentThread.reportSubmit') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.comment-indent-guide {
  width: 2px;
  background: var(--gj-divider);
  cursor: pointer;
  transition: background 150ms ease;
  flex-shrink: 0;
  align-self: stretch;
}
.comment-indent-guide:hover {
  background: var(--gj-primary);
}
</style>
