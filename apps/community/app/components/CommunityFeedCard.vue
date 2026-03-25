<script setup lang="ts">
import type { CommunityFeedItem } from '../utils/community'
import { computed, onBeforeUnmount, ref } from 'vue'
import { deleteCommunityPost, submitReport, toggleCommunityFollow, toggleCommunityPostDislike, toggleCommunityPostFavorite, toggleCommunityPostLike } from '../utils/community-api'

const props = withDefaults(defineProps<{
  activeSort?: 'active' | 'latest' | 'recommended'
  canDelete?: boolean
  initialDisliked?: boolean
  initialFavorited?: boolean
  initialFollowed?: boolean
  initialHidden?: boolean
  initialLiked?: boolean
  position?: number
  post: CommunityFeedItem
}>(), {
  activeSort: 'latest',
  canDelete: false,
  initialDisliked: false,
  initialFavorited: false,
  initialFollowed: false,
  initialHidden: false,
  initialLiked: false,
  position: 0,
})

const emit = defineEmits<{
  deleted: [postId: string]
  hide: [postId: string]
  unhide: [postId: string]
}>()

const runtimeConfig = useRuntimeConfig()
const auth = useCommunityAuth()
const { t } = useCommunityI18n()

const liked = ref(props.initialLiked)
const disliked = ref(props.initialDisliked)
const favorited = ref(props.initialFavorited)
const followed = ref(props.initialFollowed)
const localReactionCount = ref(Number(props.post.reactionCount) || 0)
const localDislikeCount = ref(Number(props.post.dislikeCount) || 0)
const localFavoriteCount = ref(props.post.favoriteCount)
const likeSubmitting = ref(false)
const dislikeSubmitting = ref(false)
const favoriteSubmitting = ref(false)
const toastMessage = ref('')
const menuOpen = ref(false)
const hidden = ref(props.initialHidden)
let toastTimer: ReturnType<typeof setTimeout> | null = null

const isAnonymous = computed(() => props.post.author.isAnonymous)
const isPollPost = computed(() => (props.post.metadata as Record<string, unknown> | null)?.postType === 'poll')

const pollPreviewOptions = computed(() => {
  const meta = props.post.metadata as Record<string, unknown> | null
  if (!meta?.pollOptionTexts || !Array.isArray(meta.pollOptionTexts))
    return []
  return (meta.pollOptionTexts as string[]).slice(0, 3)
})

const pollTotalOptions = computed(() => {
  const meta = props.post.metadata as Record<string, unknown> | null
  if (!meta?.pollOptionTexts || !Array.isArray(meta.pollOptionTexts))
    return 0
  return (meta.pollOptionTexts as string[]).length
})

const pollTotalVotes = computed(() => {
  const meta = props.post.metadata as Record<string, unknown> | null
  return typeof meta?.pollTotalVotes === 'number' ? meta.pollTotalVotes : 0
})

const IMAGE_COVER_RE = /\.(?:jpe?g|png|gif|webp|avif|bmp)(?:\?|$)/i

// Collect all image URLs from coverUrl + metadata.attachments
const allImageUrls = computed(() => {
  const urls: string[] = []
  // Add cover image first if available
  if (props.post.coverUrl && IMAGE_COVER_RE.test(props.post.coverUrl)) {
    urls.push(props.post.coverUrl)
  }
  // Add images from metadata.attachments
  const meta = props.post.metadata as Record<string, unknown> | null
  if (meta?.attachments && Array.isArray(meta.attachments)) {
    for (const att of meta.attachments as Array<{ url?: string }>) {
      if (att?.url && IMAGE_COVER_RE.test(att.url) && !urls.includes(att.url)) {
        urls.push(att.url)
      }
    }
  }
  return urls
})

const imageCount = computed(() => allImageUrls.value.length)

// Anonymous → momo avatar; public → author avatar or null (first-letter fallback)
const metaAvatarUrl = computed(() => {
  if (isAnonymous.value) {
    return '/momo.svg'
  }
  return props.post.author.avatarUrl ?? null
})

const metaInitial = computed(() => {
  const name = props.post.author.displayName || props.post.author.username || '?'
  return name.slice(0, 1).toUpperCase()
})

const metaName = computed(() => isAnonymous.value ? 'momo' : props.post.author.displayName)
const metaLink = computed(() => isAnonymous.value ? null : (props.post.author.username ? `/u/${props.post.author.username}` : null))

// 时间高亮：3 天以内的帖子
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000
const displayTime = computed(() => {
  if (props.activeSort === 'active' && props.post.lastCommentAt) {
    return props.post.lastCommentAt
  }
  return props.post.publishedAt
})
const isRecentTime = computed(() => {
  const time = displayTime.value
  if (!time)
    return false
  return Date.now() - new Date(time).getTime() < THREE_DAYS_MS
})

const totalLikes = computed(() => new Intl.NumberFormat('zh-CN').format(localReactionCount.value))
const totalDislikes = computed(() => new Intl.NumberFormat('zh-CN').format(localDislikeCount.value))
const totalComments = computed(() => new Intl.NumberFormat('zh-CN').format(props.post.commentCount))

function formatRelativeTime(value: string | null) {
  if (!value) {
    return t('time.justNow')
  }

  const delta = Date.now() - new Date(value).getTime()
  if (delta <= 0) {
    return t('time.justNow')
  }

  const oneMinute = 1000 * 60
  const oneHour = oneMinute * 60
  const oneDay = oneHour * 24
  const sevenDays = oneDay * 7

  if (delta < oneHour) {
    return t('time.minutesAgo', { n: Math.max(1, Math.floor(delta / oneMinute)) })
  }

  if (delta < oneDay) {
    return t('time.hoursAgo', { n: Math.floor(delta / oneHour) })
  }

  if (delta < sevenDays) {
    return t('time.daysAgo', { n: Math.floor(delta / oneDay) })
  }

  const date = new Date(value)
  const now = new Date()
  if (date.getFullYear() === now.getFullYear()) {
    return t('time.monthDay', { month: date.getMonth() + 1, day: date.getDate() })
  }
  return t('time.yearMonthDay', { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() })
}

const relativePublished = computed(() => formatRelativeTime(displayTime.value))

function showToast(message: string) {
  toastMessage.value = message
  if (toastTimer) {
    clearTimeout(toastTimer)
  }
  toastTimer = setTimeout(() => {
    toastMessage.value = ''
  }, 2000)
}

function requireLogin(): boolean {
  return auth.requireLogin()
}

function toggleMenu() {
  menuOpen.value = !menuOpen.value
}

function closeMenu() {
  menuOpen.value = false
}

function handleCloseMenuOnClickOutside(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (!target.closest('[data-feed-menu]')) {
    closeMenu()
  }
}

const deleteConfirm = ref(false)
const deleteSubmitting = ref(false)

const isPostOwner = computed(() => {
  if (props.canDelete)
    return true
  if (!auth.isLoggedIn.value || !auth.user.value)
    return false
  // Public posts: compare userId
  if (props.post.author.userId)
    return props.post.author.userId === auth.user.value.id
  // Anonymous posts: compare anonymousIdentityId
  if (props.post.anonymousIdentityId && auth.anonymousToken.value?.identityId)
    return props.post.anonymousIdentityId === auth.anonymousToken.value.identityId
  return false
})

async function handleDeletePost() {
  if (deleteSubmitting.value)
    return
  deleteSubmitting.value = true
  try {
    await deleteCommunityPost(
      runtimeConfig.public.gatewayApiBase,
      props.post.id,
      isAnonymous.value ? auth.anonymousToken.value?.token : undefined,
    )
    emit('deleted', props.post.id)
    showToast(t('feedCard.toastDeleted'))
  }
  catch {
    showToast(t('feedCard.toastDeleteFailed'))
  }
  finally {
    deleteSubmitting.value = false
    deleteConfirm.value = false
    closeMenu()
  }
}

const reportDialogOpen = ref(false)
const reportReason = ref('')
const reportSubmitting = ref(false)

const followSubmitting = ref(false)

function handleMenuAction(action: 'favorite' | 'follow' | 'not-interested' | 'report') {
  closeMenu()
  if (action === 'favorite') {
    void handleFavorite()
    return
  }
  if (!requireLogin()) {
    return
  }
  if (action === 'follow') {
    void handleFollow()
    return
  }
  if (action === 'report') {
    reportDialogOpen.value = true
    reportReason.value = ''
    return
  }
  if (action === 'not-interested') {
    void handleNotInterested()
  }
}

async function handleNotInterested() {
  if (!requireLogin())
    return
  try {
    await toggleCommunityFollow(runtimeConfig.public.gatewayApiBase, 'post_hide', props.post.id)
    if (hidden.value) {
      hidden.value = false
      showToast(t('feedCard.toastCancelNotInterested'))
      emit('unhide', props.post.id)
    }
    else {
      hidden.value = true
      showToast(t('feedCard.toastNotInterested'))
      emit('hide', props.post.id)
    }
  }
  catch {
    showToast(t('common.operationFailed'))
  }
}

async function handleFollow() {
  if (!requireLogin() || followSubmitting.value)
    return
  followSubmitting.value = true
  const prevFollowed = followed.value
  followed.value = !followed.value
  try {
    const result = await toggleCommunityFollow(runtimeConfig.public.gatewayApiBase, 'post', props.post.id)
    followed.value = result.followed
    showToast(result.followed ? t('feedCard.toastFollowed') : t('feedCard.toastUnfollowed'))
  }
  catch {
    followed.value = prevFollowed
    showToast(t('common.operationFailed'))
  }
  finally {
    followSubmitting.value = false
  }
}

async function handleSubmitReport() {
  if (!reportReason.value.trim() || reportSubmitting.value)
    return
  reportSubmitting.value = true
  try {
    await submitReport(runtimeConfig.public.gatewayApiBase, {
      targetType: 'post',
      targetId: props.post.id,
      reason: reportReason.value.trim(),
    })
    reportDialogOpen.value = false
    showToast(t('feedCard.toastReported'))
    emit('hide', props.post.id)
  }
  catch {
    showToast(t('feedCard.toastReportFailed'))
  }
  finally {
    reportSubmitting.value = false
  }
}

async function handleLike() {
  if (!requireLogin() || likeSubmitting.value || dislikeSubmitting.value) {
    return
  }
  likeSubmitting.value = true
  const prevLiked = liked.value
  const prevDisliked = disliked.value
  const prevLikeCount = localReactionCount.value
  const prevDislikeCount = localDislikeCount.value

  // 乐观更新图标
  liked.value = !liked.value
  if (liked.value && disliked.value) {
    disliked.value = false
  }

  try {
    const result = await toggleCommunityPostLike(runtimeConfig.public.gatewayApiBase, props.post.id)
    liked.value = result.reacted
    if (result.reacted) {
      disliked.value = false
    }
    // 使用服务端返回的真实计数
    localReactionCount.value = Number(result.likeCount) || 0
    localDislikeCount.value = Number(result.dislikeCount) || 0
  }
  catch {
    liked.value = prevLiked
    disliked.value = prevDisliked
    localReactionCount.value = prevLikeCount
    localDislikeCount.value = prevDislikeCount
    showToast(t('common.operationFailed'))
  }
  finally {
    likeSubmitting.value = false
  }
}

async function handleDislike() {
  if (!requireLogin() || dislikeSubmitting.value || likeSubmitting.value) {
    return
  }
  dislikeSubmitting.value = true
  const prevLiked = liked.value
  const prevDisliked = disliked.value
  const prevLikeCount = localReactionCount.value
  const prevDislikeCount = localDislikeCount.value

  // 乐观更新图标
  disliked.value = !disliked.value
  if (disliked.value && liked.value) {
    liked.value = false
  }

  try {
    const result = await toggleCommunityPostDislike(runtimeConfig.public.gatewayApiBase, props.post.id)
    disliked.value = result.reacted
    if (result.reacted) {
      liked.value = false
    }
    // 使用服务端返回的真实计数
    localReactionCount.value = Number(result.likeCount) || 0
    localDislikeCount.value = Number(result.dislikeCount) || 0
  }
  catch {
    liked.value = prevLiked
    disliked.value = prevDisliked
    localReactionCount.value = prevLikeCount
    localDislikeCount.value = prevDislikeCount
    showToast(t('common.operationFailed'))
  }
  finally {
    dislikeSubmitting.value = false
  }
}

async function handleFavorite() {
  if (!requireLogin() || favoriteSubmitting.value) {
    return
  }
  favoriteSubmitting.value = true
  const prevFavorited = favorited.value
  const prevCount = localFavoriteCount.value
  favorited.value = !favorited.value
  localFavoriteCount.value += favorited.value ? 1 : -1
  try {
    const result = await toggleCommunityPostFavorite(runtimeConfig.public.gatewayApiBase, props.post.id, auth.anonymousToken.value?.token)
    favorited.value = result.favorited
    localFavoriteCount.value = prevCount + (result.favorited ? 1 : -1)
  }
  catch {
    favorited.value = prevFavorited
    localFavoriteCount.value = prevCount
    showToast(t('common.operationFailed'))
  }
  finally {
    favoriteSubmitting.value = false
  }
}

watch(() => props.initialLiked, (val) => {
  liked.value = val
})
watch(() => props.initialDisliked, (val) => {
  disliked.value = val
})
watch(() => props.initialFavorited, (val) => {
  favorited.value = val
})
watch(() => props.initialFollowed, (val) => {
  followed.value = val
})
watch(() => props.initialHidden, (val) => {
  hidden.value = val
})

onMounted(() => {
  document.addEventListener('click', handleCloseMenuOnClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleCloseMenuOnClickOutside)
  if (toastTimer) {
    clearTimeout(toastTimer)
  }
})
</script>

<template>
  <article class="gj-main-card cursor-pointer p-4 transition-[background] duration-150 ease-linear hover:bg-[var(--gj-hover)]">
    <!-- Header: board + time (left) / three-dot menu (right) -->
    <div class="mb-1.5 flex items-center justify-between gap-2">
      <div class="flex min-w-0 items-center gap-1.5 text-[12px] leading-none text-[var(--gj-muted)]">
        <NuxtLink
          :to="`/s/${post.board.slug}`"
          class="shrink-0 text-[12px] text-[var(--gj-muted)] hover:text-[var(--gj-text)]"
        >
          {{ post.board.name }}
        </NuxtLink>
        <span class="text-[var(--gj-border)]">&middot;</span>
        <span class="shrink-0" :class="isRecentTime ? 'font-semibold text-[var(--gj-primary)]' : ''">{{ relativePublished }}</span>
      </div>

      <!-- Three-dot dropdown -->
      <div class="relative shrink-0" data-feed-menu>
        <button
          type="button"
          class="flex h-6 w-6 items-center justify-center rounded-full text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]"
          :aria-label="t('feedCard.moreActions')"
          @click.stop="toggleMenu"
        >
          <i class="fa-solid fa-ellipsis text-[12px]" />
        </button>

        <Transition name="fade">
          <div
            v-if="menuOpen"
            class="absolute right-0 top-7 z-20 min-w-[140px] rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] py-1 shadow-[var(--gj-shadow-lg)]"
          >
            <button
              type="button"
              class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] transition-colors hover:bg-[var(--gj-hover)]"
              :class="followed ? 'text-[var(--gj-primary)]' : 'text-[var(--gj-text)]'"
              @click="handleMenuAction('follow')"
            >
              <i class="w-3.5 text-center text-[11px] text-[var(--gj-muted)]" :class="followed ? 'fa-solid fa-bell' : 'fa-regular fa-bell'" />
              {{ followed ? t('feedCard.unfollow') : t('feedCard.follow') }}
            </button>
            <button
              type="button"
              class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] transition-colors hover:bg-[var(--gj-hover)]"
              :class="favorited ? 'text-[var(--gj-warning)]' : 'text-[var(--gj-text)]'"
              @click="handleMenuAction('favorite')"
            >
              <i class="w-3.5 text-center text-[11px] text-[var(--gj-muted)]" :class="favorited ? 'fa-solid fa-bookmark' : 'fa-regular fa-bookmark'" />
              {{ favorited ? t('feedCard.unfavorite') : t('feedCard.favorite') }}
            </button>
            <button
              type="button"
              class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] transition-colors hover:bg-[var(--gj-hover)]"
              :class="hidden ? 'text-[var(--gj-primary)]' : 'text-[var(--gj-text)]'"
              @click="handleMenuAction('not-interested')"
            >
              <i class="w-3.5 text-center text-[11px] text-[var(--gj-muted)]" :class="hidden ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash'" />
              {{ hidden ? t('feedCard.cancelNotInterested') : t('feedCard.notInterested') }}
            </button>
            <template v-if="isPostOwner">
              <div class="my-1 border-t border-[var(--gj-divider)]" />
              <button
                v-if="!deleteConfirm"
                type="button"
                class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] text-[var(--gj-danger)] transition-colors hover:bg-[var(--gj-hover)]"
                @click.stop="deleteConfirm = true"
              >
                <i class="fa-regular fa-trash-can w-3.5 text-center text-[11px]" />
                {{ t('feedCard.deletePost') }}
              </button>
              <button
                v-else
                type="button"
                class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] font-semibold text-[var(--gj-danger)] transition-colors hover:bg-[var(--gj-danger-light)]"
                :disabled="deleteSubmitting"
                @click.stop="handleDeletePost"
              >
                <i class="fa-solid fa-trash-can w-3.5 text-center text-[11px]" />
                {{ deleteSubmitting ? t('feedCard.deleting') : t('feedCard.confirmDelete') }}
              </button>
            </template>
            <div class="my-1 border-t border-[var(--gj-divider)]" />
            <button
              type="button"
              class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] text-[var(--gj-danger)] transition-colors hover:bg-[var(--gj-hover)]"
              @click="handleMenuAction('report')"
            >
              <i class="fa-regular fa-flag w-3.5 text-center text-[11px]" />
              {{ t('feedCard.report') }}
            </button>
          </div>
        </Transition>
      </div>
    </div>

    <!-- Title -->
    <NuxtLink :to="`/p/${post.id}`" class="mb-1.5 block">
      <h2 class="text-base font-bold leading-[1.4] text-[var(--gj-text)]">
        <span v-if="isPollPost" class="mr-1 inline-flex items-center rounded-[var(--gj-radius-sm)] bg-[var(--gj-info-light)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--gj-info)]">{{ t('feedCard.pollTag') }}</span>
        {{ post.title }}
      </h2>
    </NuxtLink>

    <!-- Excerpt + single cover image (1 image: right-side thumbnail) -->
    <div v-if="imageCount === 1" class="flex gap-3">
      <div class="min-w-0 flex-1">
        <NuxtLink
          v-if="post.excerpt"
          :to="`/p/${post.id}`"
          class="mb-[10px] block text-sm leading-relaxed text-[var(--gj-text)] opacity-85 line-clamp-2"
        >
          {{ post.excerpt.replace(/<[^>]*>/g, '') }}
        </NuxtLink>
      </div>
      <NuxtLink :to="`/p/${post.id}`" class="shrink-0">
        <img
          :src="allImageUrls[0]"
          :alt="post.title"
          class="h-[96px] w-[72px] rounded-[var(--gj-radius-sm)] object-cover"
          loading="lazy"
        >
      </NuxtLink>
    </div>

    <!-- Excerpt only (0, 2-3, or 4+ images — excerpt stands alone) -->
    <NuxtLink
      v-else-if="post.excerpt"
      :to="`/p/${post.id}`"
      class="mb-[10px] block text-sm leading-relaxed text-[var(--gj-text)] opacity-85 line-clamp-2"
    >
      {{ post.excerpt.replace(/<[^>]*>/g, '') }}
    </NuxtLink>

    <!-- 2-3 images: horizontal row below excerpt -->
    <NuxtLink
      v-if="imageCount >= 2 && imageCount <= 3"
      :to="`/p/${post.id}`"
      class="mb-[10px] mt-2 grid grid-cols-3 gap-1.5"
    >
      <img
        v-for="(url, idx) in allImageUrls.slice(0, 3)"
        :key="idx"
        :src="url"
        :alt="`${post.title} - ${idx + 1}`"
        class="h-[120px] w-full rounded-[var(--gj-radius-sm)] object-cover"
        loading="lazy"
      >
    </NuxtLink>

    <!-- 4+ images: 2x2 grid with +N overlay on 4th cell -->
    <NuxtLink
      v-if="imageCount >= 4"
      :to="`/p/${post.id}`"
      class="mb-[10px] grid grid-cols-2 gap-1.5"
    >
      <img
        v-for="(url, idx) in allImageUrls.slice(0, 3)"
        :key="idx"
        :src="url"
        :alt="`${post.title} - ${idx + 1}`"
        class="h-[120px] w-full rounded-[var(--gj-radius-sm)] object-cover"
        loading="lazy"
      >
      <div class="relative h-[120px] overflow-hidden rounded-[var(--gj-radius-sm)]">
        <img
          :src="allImageUrls[3]"
          :alt="`${post.title} - 4`"
          class="h-full w-full object-cover"
          loading="lazy"
        >
        <div
          v-if="imageCount > 4"
          class="absolute inset-0 flex items-center justify-center bg-black/40 text-[16px] font-bold text-white"
        >
          +{{ imageCount - 4 }}
        </div>
      </div>
    </NuxtLink>

    <!-- Poll preview -->
    <div v-if="isPollPost && pollPreviewOptions.length > 0" class="mb-2 mt-2 rounded-[var(--gj-radius-sm)] bg-[var(--gj-elevated)] px-3.5 py-2.5">
      <div
        v-for="(option, idx) in pollPreviewOptions"
        :key="idx"
        class="flex items-center gap-2 py-1 text-[13px] text-[var(--gj-muted)]"
      >
        <i class="fa-regular fa-circle text-[10px]" />
        {{ option }}
      </div>
      <span v-if="pollTotalOptions > 3" class="mt-1 block text-[11px] text-[var(--gj-muted)]">
        {{ t('feedCard.pollMore', { n: pollTotalOptions, votes: pollTotalVotes }) }}
      </span>
    </div>

    <!-- Bottom row: avatar + username (left) / action buttons (right) -->
    <div class="flex items-center justify-between gap-2 text-[12px] text-[var(--gj-muted)]">
      <!-- Avatar + username -->
      <div class="flex min-w-0 items-center gap-1.5">
        <img
          v-if="metaAvatarUrl"
          :src="metaAvatarUrl"
          :alt="metaName"
          class="h-5 w-5 shrink-0 rounded-full bg-[var(--gj-chip)] object-cover"
        >
        <span v-else class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--gj-primary-lighter)] text-[10px] font-bold text-[var(--gj-primary)]">{{ metaInitial }}</span>
        <NuxtLink
          v-if="metaLink"
          :to="metaLink"
          class="min-w-0 truncate text-[12px] font-semibold text-[var(--gj-text)] hover:underline"
        >
          {{ metaName }}
        </NuxtLink>
        <span v-else class="min-w-0 truncate text-[12px] font-semibold text-[var(--gj-text)]">{{ metaName }}</span>
      </div>

      <!-- Action buttons -->
      <div class="flex shrink-0 items-center gap-1 text-[var(--gj-muted)]">
        <button
          type="button"
          class="flex items-center gap-1 rounded-[var(--gj-radius-sm)] px-2 py-1 text-[12px] transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]"
          :class="liked ? 'text-[var(--gj-primary)]' : ''"
          :aria-label="t('feedCard.upvote')"
          @click="handleLike"
        >
          <i class="fa-solid fa-arrow-up text-[11px]" />
          {{ totalLikes }}
        </button>
        <button
          type="button"
          class="flex items-center gap-1 rounded-[var(--gj-radius-sm)] px-2 py-1 text-[12px] transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]"
          :class="disliked ? 'text-[var(--gj-danger)]' : ''"
          :aria-label="t('feedCard.downvote')"
          @click="handleDislike"
        >
          <i class="fa-solid fa-arrow-down text-[11px]" />
          {{ totalDislikes }}
        </button>
        <span class="mx-1 h-3.5 w-px bg-[var(--gj-divider)]" />
        <NuxtLink
          :to="`/p/${post.id}#comments`"
          class="flex items-center gap-1 rounded-[var(--gj-radius-sm)] px-2 py-1 text-[12px] transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]"
        >
          <i class="fa-regular fa-comment text-[11px]" />
          {{ totalComments }}
        </NuxtLink>
        <button
          type="button"
          class="flex items-center gap-1 rounded-[var(--gj-radius-sm)] px-2 py-1 text-[12px] transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]"
          :class="favorited ? 'text-[var(--gj-warning)]' : ''"
          @click="handleFavorite"
        >
          <i class="text-[11px]" :class="favorited ? 'fa-solid fa-bookmark' : 'fa-regular fa-bookmark'" />
        </button>
      </div>
    </div>

    <Transition name="fade">
      <div
        v-if="toastMessage"
        class="mt-1.5 rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2.5 py-1 text-[11px] text-[var(--gj-muted)]"
      >
        {{ toastMessage }}
      </div>
    </Transition>

    <!-- Report Dialog -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="reportDialogOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50" @click.self="reportDialogOpen = false">
          <div class="mx-4 w-full max-w-md rounded-[var(--gj-radius-lg)] bg-[var(--gj-panel)] p-6 shadow-[var(--gj-shadow-float)]">
            <h3 class="mb-4 text-base font-semibold text-[var(--gj-text)]">
              {{ t('feedCard.reportTitle') }}
            </h3>
            <textarea
              v-model="reportReason"
              class="w-full rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-elevated)] px-3 py-2 text-sm text-[var(--gj-text)] outline-none placeholder:text-[var(--gj-muted)]"
              rows="4"
              :placeholder="t('feedCard.reportPlaceholder')"
              maxlength="1000"
            />
            <div class="mt-4 flex justify-end gap-2">
              <button type="button" class="rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] px-4 py-2 text-sm text-[var(--gj-text)]" @click="reportDialogOpen = false">
                {{ t('common.cancel') }}
              </button>
              <button
                type="button"
                class="rounded-[var(--gj-radius-md)] bg-[var(--gj-danger)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                :disabled="reportReason.trim().length < 2 || reportSubmitting"
                @click="handleSubmitReport"
              >
                {{ reportSubmitting ? t('feedCard.reportSubmitting') : t('feedCard.reportSubmit') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </article>
</template>
