<script setup lang="ts">
import { submitReport, toggleCommunityFollow, toggleCommunityPostDislike, toggleCommunityPostFavorite, toggleCommunityPostLike } from '../utils/community-api'

const props = withDefaults(defineProps<{
  postId: string
  initialLiked?: boolean
  initialDisliked?: boolean
  initialFavorited?: boolean
  initialFollowed?: boolean
  initialHidden?: boolean
  likeCount?: number
  dislikeCount?: number
  commentCount?: number
  authorUserId?: string
  isAuthor?: boolean
  mode?: 'actions-only' | 'full' | 'menu-only'
}>(), {
  mode: 'full',
})

const emit = defineEmits<{
  delete: []
  edit: []
}>()
const runtimeConfig = useRuntimeConfig()
const auth = useCommunityAuth()
const { t } = useCommunityI18n()

const liked = ref(props.initialLiked ?? false)
const disliked = ref(props.initialDisliked ?? false)
const favorited = ref(props.initialFavorited ?? false)
const followed = ref(props.initialFollowed ?? false)
const hidden = ref(props.initialHidden ?? false)
const currentLikeCount = ref(Number(props.likeCount) || 0)
const currentDislikeCount = ref(Number(props.dislikeCount) || 0)
const likeSubmitting = ref(false)
const dislikeSubmitting = ref(false)
const favoriteSubmitting = ref(false)
const menuOpen = ref(false)
const toastMessage = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null

// Report dialog
const reportDialogOpen = ref(false)
const reportReason = ref('')
const reportSubmitting = ref(false)

const totalLikes = computed(() => new Intl.NumberFormat('zh-CN').format(currentLikeCount.value))
const totalDislikes = computed(() => new Intl.NumberFormat('zh-CN').format(currentDislikeCount.value))

function requireLogin(): boolean {
  return auth.requireLogin()
}

function showToast(message: string) {
  toastMessage.value = message
  if (toastTimer) {
    clearTimeout(toastTimer)
  }
  toastTimer = setTimeout(() => {
    toastMessage.value = ''
  }, 2000)
}

function toggleMenu() {
  menuOpen.value = !menuOpen.value
}

function closeMenu() {
  menuOpen.value = false
}

function handleCloseMenuOnClickOutside(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (!target.closest('[data-post-menu]')) {
    closeMenu()
  }
}

const followSubmitting = ref(false)

function handleMenuAction(action: 'favorite' | 'follow' | 'not-interested' | 'report') {
  closeMenu()
  if (action === 'favorite') {
    void handleToggleFavorite()
    return
  }
  if (!requireLogin()) {
    return
  }
  if (action === 'follow') {
    void handleToggleFollow()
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
    await toggleCommunityFollow(runtimeConfig.public.gatewayApiBase, 'post_hide', props.postId)
    if (hidden.value) {
      hidden.value = false
      showToast(t('postActions.toastCancelNotInterested'))
    }
    else {
      hidden.value = true
      showToast(t('postActions.toastNotInterested'))
    }
  }
  catch {
    showToast(t('common.operationFailed'))
  }
}

async function handleToggleFollow() {
  if (!requireLogin() || followSubmitting.value)
    return
  followSubmitting.value = true
  const prevFollowed = followed.value
  followed.value = !followed.value
  try {
    const result = await toggleCommunityFollow(runtimeConfig.public.gatewayApiBase, 'post', props.postId)
    followed.value = result.followed
    showToast(result.followed ? t('postActions.toastFollowed') : t('postActions.toastUnfollowed'))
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
      targetId: props.postId,
      reason: reportReason.value.trim(),
    })
    reportDialogOpen.value = false
    showToast(t('postActions.toastReported'))
  }
  catch {
    showToast(t('postActions.toastReportFailed'))
  }
  finally {
    reportSubmitting.value = false
  }
}

async function handleToggleLike() {
  if (!requireLogin() || likeSubmitting.value || dislikeSubmitting.value) {
    return
  }
  likeSubmitting.value = true
  const prevLiked = liked.value
  const prevDisliked = disliked.value
  const prevLikeCount = currentLikeCount.value
  const prevDislikeCount = currentDislikeCount.value

  // 乐观更新图标
  liked.value = !liked.value
  if (liked.value && disliked.value) {
    disliked.value = false
  }

  try {
    const result = await toggleCommunityPostLike(runtimeConfig.public.gatewayApiBase, props.postId)
    liked.value = result.reacted
    if (result.reacted) {
      disliked.value = false
    }
    // 使用服务端返回的真实计数
    currentLikeCount.value = Number(result.likeCount) || 0
    currentDislikeCount.value = Number(result.dislikeCount) || 0
  }
  catch {
    liked.value = prevLiked
    disliked.value = prevDisliked
    currentLikeCount.value = prevLikeCount
    currentDislikeCount.value = prevDislikeCount
    showToast(t('common.operationFailed'))
  }
  finally {
    likeSubmitting.value = false
  }
}

async function handleToggleDislike() {
  if (!requireLogin() || dislikeSubmitting.value || likeSubmitting.value) {
    return
  }
  dislikeSubmitting.value = true
  const prevLiked = liked.value
  const prevDisliked = disliked.value
  const prevLikeCount = currentLikeCount.value
  const prevDislikeCount = currentDislikeCount.value

  // 乐观更新图标
  disliked.value = !disliked.value
  if (disliked.value && liked.value) {
    liked.value = false
  }

  try {
    const result = await toggleCommunityPostDislike(runtimeConfig.public.gatewayApiBase, props.postId)
    disliked.value = result.reacted
    if (result.reacted) {
      liked.value = false
    }
    // 使用服务端返回的真实计数
    currentLikeCount.value = Number(result.likeCount) || 0
    currentDislikeCount.value = Number(result.dislikeCount) || 0
  }
  catch {
    liked.value = prevLiked
    disliked.value = prevDisliked
    currentLikeCount.value = prevLikeCount
    currentDislikeCount.value = prevDislikeCount
    showToast(t('common.operationFailed'))
  }
  finally {
    dislikeSubmitting.value = false
  }
}

async function handleToggleFavorite() {
  if (!requireLogin() || favoriteSubmitting.value) {
    return
  }
  favoriteSubmitting.value = true
  const prevFavorited = favorited.value
  favorited.value = !favorited.value
  try {
    const result = await toggleCommunityPostFavorite(runtimeConfig.public.gatewayApiBase, props.postId, auth.anonymousToken.value?.token)
    favorited.value = result.favorited
  }
  catch {
    favorited.value = prevFavorited
    showToast(t('common.operationFailed'))
  }
  finally {
    favoriteSubmitting.value = false
  }
}

async function handleShare() {
  const url = `${window.location.origin}/p/${props.postId}`
  try {
    await navigator.clipboard.writeText(url)
    showToast(t('postActions.toastLinkCopied'))
  }
  catch {
    showToast(t('postActions.toastCopyFailed'))
  }
}

watch(() => props.initialLiked, (val) => {
  if (val !== undefined) {
    liked.value = val
  }
})
watch(() => props.initialDisliked, (val) => {
  if (val !== undefined) {
    disliked.value = val
  }
})
watch(() => props.initialFavorited, (val) => {
  if (val !== undefined) {
    favorited.value = val
  }
})
watch(() => props.initialFollowed, (val) => {
  if (val !== undefined) {
    followed.value = val
  }
})
watch(() => props.initialHidden, (val) => {
  if (val !== undefined) {
    hidden.value = val
  }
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
  <div class="flex items-center gap-1 text-[12px] font-medium text-[var(--gj-muted)]">
    <!-- Up / count / Down pill -->
    <template v-if="mode !== 'menu-only'">
      <div class="flex items-center rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)]">
        <button
          type="button"
          class="flex items-center gap-1 rounded-l-[var(--gj-radius-sm)] px-2 py-1 transition-colors hover:bg-[var(--gj-border)] hover:text-[var(--gj-text)]"
          :class="liked ? 'text-[var(--gj-primary)]' : ''"
          :aria-label="t('feedCard.upvote')"
          @click="handleToggleLike"
        >
          <i class="fa-solid fa-arrow-up text-[11px]" />
          <span class="text-[12px] font-semibold">{{ totalLikes }}</span>
        </button>
        <span class="h-3.5 w-px bg-[var(--gj-border)]" />
        <button
          type="button"
          class="flex items-center gap-1 rounded-r-[var(--gj-radius-sm)] px-2 py-1 transition-colors hover:bg-[var(--gj-border)] hover:text-[var(--gj-text)]"
          :class="disliked ? 'text-[var(--gj-danger)]' : ''"
          :aria-label="t('feedCard.downvote')"
          @click="handleToggleDislike"
        >
          <i class="fa-solid fa-arrow-down text-[11px]" />
          <span class="text-[12px] font-semibold">{{ totalDislikes }}</span>
        </button>
      </div>

      <!-- Comment count -->
      <a
        href="#comments"
        class="flex items-center gap-1 rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2.5 py-1 transition-colors hover:bg-[var(--gj-border)] hover:text-[var(--gj-text)]"
      >
        <i class="fa-regular fa-comment text-[11px]" />
        {{ commentCount ?? 0 }}
      </a>

      <!-- Share -->
      <button
        type="button"
        class="flex items-center gap-1 rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2.5 py-1 transition-colors hover:bg-[var(--gj-border)] hover:text-[var(--gj-text)]"
        @click="handleShare"
      >
        <i class="fa-regular fa-share-from-square text-[11px]" />
        {{ t('postActions.share') }}
      </button>
    </template>

    <!-- Three-dot menu -->
    <div v-if="mode !== 'actions-only'" class="relative" :class="mode === 'menu-only' ? '' : 'ml-auto'" data-post-menu>
      <button
        type="button"
        class="flex h-6 w-6 items-center justify-center rounded-full transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]"
        :aria-label="t('postActions.moreActions')"
        @click.stop="toggleMenu"
      >
        <i class="fa-solid fa-ellipsis text-[11px]" />
      </button>

      <Transition name="fade">
        <div
          v-if="menuOpen"
          class="absolute right-0 z-20 min-w-[140px] rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-panel)] py-1 shadow-[var(--gj-shadow-md)]"
          :class="mode === 'menu-only' ? 'top-7' : 'bottom-8'"
        >
          <template v-if="isAuthor">
            <button
              type="button"
              class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
              @click="closeMenu(); emit('edit')"
            >
              <i class="fa-regular fa-pen-to-square w-3.5 text-center text-[11px] text-[var(--gj-muted)]" />
              {{ t('postActions.editPost') }}
            </button>
            <button
              type="button"
              class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] text-[var(--gj-danger)] transition-colors hover:bg-[var(--gj-hover)]"
              @click="closeMenu(); emit('delete')"
            >
              <i class="fa-regular fa-trash-can w-3.5 text-center text-[11px]" />
              {{ t('postActions.deletePost') }}
            </button>
            <div class="my-1 border-t border-[var(--gj-divider)]" />
          </template>
          <button
            type="button"
            class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] transition-colors hover:bg-[var(--gj-hover)]"
            :class="followed ? 'text-[var(--gj-primary)]' : 'text-[var(--gj-text)]'"
            @click="handleMenuAction('follow')"
          >
            <i class="w-3.5 text-center text-[11px] text-[var(--gj-muted)]" :class="followed ? 'fa-solid fa-bell' : 'fa-regular fa-bell'" />
            {{ followed ? t('postActions.unfollow') : t('postActions.follow') }}
          </button>
          <button
            type="button"
            class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] transition-colors hover:bg-[var(--gj-hover)]"
            :class="favorited ? 'text-[var(--gj-warning)]' : 'text-[var(--gj-text)]'"
            @click="handleMenuAction('favorite')"
          >
            <i class="w-3.5 text-center text-[11px] text-[var(--gj-muted)]" :class="favorited ? 'fa-solid fa-bookmark' : 'fa-regular fa-bookmark'" />
            {{ favorited ? t('postActions.unfavorite') : t('postActions.favorite') }}
          </button>
          <button
            type="button"
            class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] transition-colors hover:bg-[var(--gj-hover)]"
            :class="hidden ? 'text-[var(--gj-primary)]' : 'text-[var(--gj-text)]'"
            @click="handleMenuAction('not-interested')"
          >
            <i class="w-3.5 text-center text-[11px] text-[var(--gj-muted)]" :class="hidden ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash'" />
            {{ hidden ? t('postActions.cancelNotInterested') : t('postActions.notInterested') }}
          </button>
          <div class="my-1 border-t border-[var(--gj-divider)]" />
          <button
            type="button"
            class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] text-[var(--gj-danger)] transition-colors hover:bg-[var(--gj-hover)]"
            @click="handleMenuAction('report')"
          >
            <i class="fa-regular fa-flag w-3.5 text-center text-[11px]" />
            {{ t('postActions.report') }}
          </button>
        </div>
      </Transition>
    </div>

    <!-- Toast -->
    <Transition name="fade">
      <div
        v-if="toastMessage"
        class="absolute left-1/2 top-0 z-30 -translate-x-1/2 -translate-y-full rounded bg-[var(--gj-chip)] px-2.5 py-1 text-[11px] text-[var(--gj-muted)] shadow"
      >
        {{ toastMessage }}
      </div>
    </Transition>

    <!-- Report Dialog -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="reportDialogOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-[var(--gj-mask)]" @click.self="reportDialogOpen = false">
          <div class="mx-4 w-full max-w-md rounded-[var(--gj-radius-lg)] border border-[var(--gj-border)] bg-[var(--gj-panel)] p-6 shadow-[var(--gj-shadow-lg)]">
            <h3 class="mb-4 text-base font-semibold text-[var(--gj-text)]">
              {{ t('postActions.reportTitle') }}
            </h3>
            <textarea
              v-model="reportReason"
              class="w-full rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-elevated)] px-3 py-2 text-sm text-[var(--gj-text)] outline-none placeholder:text-[var(--gj-muted)]"
              rows="4"
              :placeholder="t('postActions.reportPlaceholder')"
              maxlength="1000"
            />
            <div class="mt-1 text-right text-xs text-[var(--gj-muted)]">
              {{ reportReason.length }} / 1000
            </div>
            <div class="mt-4 flex justify-end gap-2">
              <button
                type="button"
                class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-4 py-2 text-sm text-[var(--gj-text)]"
                @click="reportDialogOpen = false"
              >
                {{ t('common.cancel') }}
              </button>
              <button
                type="button"
                class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-danger)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                :disabled="reportReason.trim().length < 2 || reportSubmitting"
                @click="handleSubmitReport"
              >
                {{ reportSubmitting ? t('postActions.reportSubmitting') : t('postActions.reportSubmit') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>
