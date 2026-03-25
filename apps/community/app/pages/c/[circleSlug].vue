<script setup lang="ts">
import type { CommunityFeedItem } from '../../utils/community'
import { GjTabs } from '@goodjob/ui'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import ChatMobileOverlay from '../../components/chat/ChatMobileOverlay.vue'

import ChatPopup from '../../components/chat/ChatPopup.vue'
import {
  dissolveCommunityCircle,
  fetchCircleMembership,
  fetchCommunityFeedPage,
  fetchDiscoveryCircleDetail,
  joinCommunityCircle,
  leaveCommunityCircle,
} from '../../utils/community-api'

definePageMeta({
  layout: 'default',
})

const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const { t } = useCommunityI18n()
const circleSlug = computed(() => String(route.params.circleSlug))

// Header data
const { data: detailData } = await useAsyncData(
  () => `circle-detail-${circleSlug.value}`,
  () => fetchDiscoveryCircleDetail(runtimeConfig.public.gatewayApiBase, circleSlug.value),
  { watch: [circleSlug] },
)

const detail = computed(() => detailData.value)
if (!detail.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Circle not found',
  })
}

// Feed state (client-side)
type FeedSort = 'active' | 'latest'

const activeSort = ref<FeedSort>('latest')
const feedItems = ref<CommunityFeedItem[]>([])
const feedNextCursor = ref<string | null>(null)
const feedLoading = ref(false)
const feedError = ref('')
const sentinelRef = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null

const sortOptions = computed<Array<{ label: string, value: FeedSort }>>(() => [
  { label: t('home.sort.latest'), value: 'latest' },
  { label: t('home.sort.active'), value: 'active' },
])

const canLoadMore = computed(() => Boolean(feedNextCursor.value))

// Feed 缓存：返回时恢复数据和滚动位置
const feedCache = useState<Record<string, { items: CommunityFeedItem[], nextCursor: string | null, sort: FeedSort, scrollTop: number }>>('circle-feed-cache', () => ({}))

function getMainScrollContainer() {
  if (!import.meta.client)
    return null
  return document.querySelector<HTMLElement>('[data-main-scroll-container="1"]')
}

function saveFeedState() {
  if (feedItems.value.length === 0)
    return
  feedCache.value = {
    ...feedCache.value,
    [circleSlug.value]: {
      items: feedItems.value,
      nextCursor: feedNextCursor.value,
      sort: activeSort.value,
      scrollTop: getMainScrollContainer()?.scrollTop ?? 0,
    },
  }
}

async function restoreFeedState(): Promise<boolean> {
  const cached = feedCache.value[circleSlug.value]
  if (!cached || cached.sort !== activeSort.value)
    return false

  feedItems.value = cached.items
  feedNextCursor.value = cached.nextCursor

  await nextTick()
  const container = getMainScrollContainer()
  if (container) {
    container.scrollTop = cached.scrollTop
  }
  return true
}

const { interactionMap } = useFeedInteractions(feedItems)

function handleHidePost(postId: string) {
  feedItems.value = feedItems.value.filter(item => item.id !== postId)
}

async function loadFeed(reset: boolean) {
  if (feedLoading.value)
    return
  if (reset) {
    feedItems.value = []
    feedNextCursor.value = null
  }
  feedLoading.value = true
  feedError.value = ''
  try {
    const response = await fetchCommunityFeedPage(runtimeConfig.public.gatewayApiBase, {
      circle: circleSlug.value,
      cursor: reset ? undefined : feedNextCursor.value ?? undefined,
      limit: 12,
      sort: activeSort.value,
    })
    if (reset) {
      feedItems.value = response.items
    }
    else {
      feedItems.value = [...feedItems.value, ...response.items]
    }
    feedNextCursor.value = response.nextCursor
  }
  catch (error) {
    feedError.value = error instanceof Error ? error.message : t('common.loadFailed')
  }
  finally {
    feedLoading.value = false
  }
}

async function loadMore() {
  if (!canLoadMore.value || feedLoading.value)
    return
  await loadFeed(false)
}

function handleSortChange(value: string) {
  const sort = value as FeedSort
  if (activeSort.value === sort)
    return
  activeSort.value = sort
  void loadFeed(true)
}

function setupObserver() {
  if (!import.meta.client || !sentinelRef.value)
    return
  observer?.disconnect()
  observer = new IntersectionObserver((entries) => {
    const entry = entries[0]
    if (entry?.isIntersecting)
      void loadMore()
  }, {
    root: document.querySelector('#gj-main-scroll-container') as Element | null,
    rootMargin: '200px 0px',
    threshold: 0,
  })
  observer.observe(sentinelRef.value)
}

// Circle membership
const auth = useCommunityAuth()
const memberStatus = ref<{ isMember: boolean, role: string | null, status: string | null }>({ isMember: false, role: null, status: null })
const memberActionLoading = ref(false)
const memberToast = ref('')
const showDissolveConfirm = ref(false)

const isOwner = computed(() => memberStatus.value.role === 'owner')

async function loadMembership() {
  if (!auth.isLoggedIn.value)
    return
  try {
    memberStatus.value = await fetchCircleMembership(runtimeConfig.public.gatewayApiBase, circleSlug.value)
  }
  catch {
    // ignore
  }
}

async function handleJoin() {
  if (!auth.requireLogin() || memberActionLoading.value)
    return
  memberActionLoading.value = true
  try {
    const res = await joinCommunityCircle(runtimeConfig.public.gatewayApiBase, circleSlug.value)
    memberToast.value = res.message
    await loadMembership()
  }
  catch {
    memberToast.value = t('common.operationFailed')
  }
  finally {
    memberActionLoading.value = false
    setTimeout(() => {
      memberToast.value = ''
    }, 2000)
  }
}

async function handleLeave() {
  if (memberActionLoading.value)
    return
  memberActionLoading.value = true
  try {
    const res = await leaveCommunityCircle(runtimeConfig.public.gatewayApiBase, circleSlug.value)
    memberToast.value = res.message
    await loadMembership()
  }
  catch {
    memberToast.value = t('common.operationFailed')
  }
  finally {
    memberActionLoading.value = false
    setTimeout(() => {
      memberToast.value = ''
    }, 2000)
  }
}

async function handleDissolve() {
  if (memberActionLoading.value)
    return
  memberActionLoading.value = true
  try {
    const res = await dissolveCommunityCircle(runtimeConfig.public.gatewayApiBase, circleSlug.value)
    memberToast.value = res.message
    showDissolveConfirm.value = false
    await navigateTo('/circles')
  }
  catch {
    memberToast.value = t('common.operationFailed')
  }
  finally {
    memberActionLoading.value = false
    setTimeout(() => {
      memberToast.value = ''
    }, 2000)
  }
}

// Chat entry
const { channels: chatChannels } = useChatUnread()
const showChatPopup = ref(false)
const showMobileChat = ref(false)
const isMobile = ref(false)

const channelUnread = computed(() => {
  const ch = chatChannels.value.find(c => c.circleSlug === circleSlug.value)
  return ch?.unreadCount ?? 0
})

function openChat() {
  if (isMobile.value) {
    showMobileChat.value = true
  }
  else {
    showChatPopup.value = true
  }
}

// Right sidebar
const rightSidebarCircleDetail = useRightSidebarCircleDetail()

watch(sentinelRef, () => {
  setupObserver()
})

watch(circleSlug, () => {
  void loadFeed(true)
})

watch(() => auth.isLoggedIn.value, (loggedIn) => {
  if (loggedIn) {
    void loadMembership()
  }
  else {
    memberStatus.value = { isMember: false, role: null, status: null }
  }
})

onMounted(async () => {
  // Detect mobile
  isMobile.value = window.matchMedia('(max-width: 1023px)').matches

  // 确保 auth 状态已从 localStorage 恢复后再加载成员状态
  await auth.ensureLoaded()
  await loadMembership()
  const restored = await restoreFeedState()
  if (!restored) {
    await loadFeed(true)
  }
  setupObserver()

  if (detail.value) {
    rightSidebarCircleDetail.activate({
      intro: detail.value.tabs.intro || null,
      members: detail.value.tabs.members.slice(0, 8).map(m => ({
        avatarUrl: m.avatarUrl,
        nickname: m.nickname,
        role: m.role,
        username: m.username,
      })),
      name: detail.value.circle.name,
      postCount: detail.value.circle.postCount,
      slug: detail.value.circle.slug,
      summary: detail.value.circle.summary,
      weeklyActivity: detail.value.circle.weeklyActivity,
    })
  }
})

onBeforeRouteLeave(() => {
  saveFeedState()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
  rightSidebarCircleDetail.clear()
})

useSeoMeta({
  title: () => `${detail.value?.circle.name} · GoodJob.Guide`,
  description: () => detail.value?.circle.summary ?? '',
  ogTitle: () => `${detail.value?.circle.name} · GoodJob.Guide`,
  ogDescription: () => detail.value?.circle.summary ?? '',
  ogUrl: () => `https://community.goodjob.guide/c/${circleSlug.value}`,
  ogImage: () => (detail.value?.circle.icon && detail.value.circle.icon.startsWith('http')) ? detail.value.circle.icon : '/logo.svg',
  ogType: 'website',
  ogSiteName: 'GoodJob.Guide · 职场社区',
  ogLocale: 'zh_CN',
  twitterCard: 'summary',
  twitterTitle: () => `${detail.value?.circle.name} · GoodJob.Guide`,
  twitterDescription: () => detail.value?.circle.summary ?? '',
  twitterImage: () => (detail.value?.circle.icon && detail.value.circle.icon.startsWith('http')) ? detail.value.circle.icon : '/logo.svg',
})

useHead({
  link: [{ rel: 'canonical', href: () => `https://community.goodjob.guide/c/${circleSlug.value}` }],
  script: [{
    type: 'application/ld+json',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      'name': detail.value?.circle.name ?? '',
      'description': detail.value?.circle.summary ?? '',
      'url': `https://community.goodjob.guide/c/${circleSlug.value}`,
    }),
  }],
})
</script>

<template>
  <section class="border-b border-[var(--gj-divider)] px-4 py-4">
    <div class="flex items-center gap-3">
      <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--gj-primary)] text-white">
        <img v-if="detail?.circle.icon && detail.circle.icon.startsWith('http')" :src="detail.circle.icon" :alt="detail?.circle.name" class="h-full w-full object-cover">
        <span v-else-if="detail?.circle.icon && detail.circle.icon.charCodeAt(0) > 127" class="text-lg leading-none">{{ detail.circle.icon }}</span>
        <span v-else class="text-sm font-bold">{{ detail?.circle.name.slice(0, 1) }}</span>
      </div>
      <div class="min-w-0 flex-1">
        <p class="text-xs font-semibold uppercase tracking-wide text-[var(--gj-muted)]">
          Circle
        </p>
        <h1 class="truncate text-2xl font-bold text-[var(--gj-text)]">
          {{ detail?.circle.name }}
        </h1>
      </div>
    </div>
    <p class="mt-2 text-sm text-[var(--gj-muted)]">
      {{ detail?.circle.summary || detail?.tabs.intro }}
    </p>
    <div class="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--gj-muted)]">
      <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1">{{ t('common.postCount', { count: detail?.circle.postCount ?? 0 }) }}</span>
      <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1">{{ t('common.weeklyActivity', { count: detail?.circle.weeklyActivity ?? 0 }) }}</span>
      <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1">{{ detail?.circle.regionNames.join(' / ') || t('circleDetail.noRegion') }}</span>

      <div class="ml-auto flex shrink-0 items-center gap-2">
        <!-- Chat entry: only for logged-in members -->
        <ClientOnly>
          <button
            v-if="auth.isLoggedIn.value && memberStatus.isMember"
            type="button"
            class="chat-entry-btn"
            @click="openChat"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            进入频道
            <span v-if="channelUnread > 0" class="chat-entry-badge">{{ channelUnread > 99 ? '99+' : channelUnread }}</span>
          </button>
        </ClientOnly>

        <!-- Join / Leave / Pending / Dissolve -->
        <button
          v-if="memberStatus.isMember && isOwner"
          type="button"
          class="shrink-0 rounded-[var(--gj-radius-sm)] border border-[var(--gj-danger)]/40 px-4 py-1.5 text-xs font-medium text-[var(--gj-danger)] transition-colors hover:bg-[var(--gj-danger-light)]"
          @click="showDissolveConfirm = true"
        >
          {{ t('circleDetail.dissolveCircle') }}
        </button>
        <button
          v-else-if="memberStatus.isMember"
          type="button"
          class="shrink-0 rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-4 py-1.5 text-xs font-medium text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
          :disabled="memberActionLoading"
          @click="handleLeave"
        >
          {{ memberActionLoading ? t('circleDetail.processing') : t('circleDetail.leaveCircle') }}
        </button>
        <button
          v-else-if="memberStatus.status === 'pending'"
          type="button"
          class="shrink-0 cursor-default rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-4 py-1.5 text-xs font-medium text-[var(--gj-muted)]"
          disabled
        >
          {{ t('circleDetail.pendingReview') }}
        </button>
        <button
          v-else
          type="button"
          class="shrink-0 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-4 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
          :disabled="memberActionLoading"
          @click="handleJoin"
        >
          {{ memberActionLoading ? t('circleDetail.processing') : t('circleDetail.joinCircle') }}
        </button>
      </div>
    </div>
    <p v-if="memberToast" class="mt-1 text-xs text-[var(--gj-muted)]">
      {{ memberToast }}
    </p>

    <GjConfirmDialog
      v-model="showDissolveConfirm"
      :title="t('circleDetail.dissolveTitle')"
      :description="t('circleDetail.dissolveDesc', { name: detail?.circle.name ?? '' })"
      :confirm-text="t('circleDetail.dissolveConfirm')"
      variant="danger"
      :loading="memberActionLoading"
      @confirm="handleDissolve"
    />
  </section>

  <section class="sticky top-0 z-20 bg-[var(--gj-bg)]/88 backdrop-blur">
    <GjTabs
      :model-value="activeSort"
      :tabs="sortOptions"
      @update:model-value="handleSortChange"
    />
  </section>

  <div v-if="feedError" class="px-4 py-6 text-sm text-[var(--gj-danger)]">
    {{ feedError }}
  </div>

  <template v-else>
    <CommunityFeedCard
      v-for="(post, index) in feedItems"
      :key="post.id"
      :initial-liked="interactionMap[post.id]?.liked ?? false"
      :initial-disliked="interactionMap[post.id]?.disliked ?? false"
      :initial-favorited="interactionMap[post.id]?.favorited ?? false"
      :initial-followed="interactionMap[post.id]?.followed ?? false"
      :initial-hidden="interactionMap[post.id]?.hidden ?? false"
      :active-sort="activeSort"
      :position="index"
      :post="post"
      @hide="handleHidePost"
    />

    <template v-if="feedLoading && feedItems.length === 0">
      <FeedCardSkeleton v-for="n in 6" :key="n" />
    </template>
    <div v-if="!feedLoading && feedItems.length === 0" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
      {{ t('circleDetail.noPosts') }}
    </div>
    <BrandLoading v-if="feedLoading && feedItems.length > 0" />
    <div v-if="!feedLoading && !canLoadMore && feedItems.length > 0" class="px-4 py-6 text-center text-xs text-[var(--gj-muted)]">
      {{ t('common.noMore') }}
    </div>
    <div ref="sentinelRef" class="h-1 w-full" />
  </template>

  <!-- Chat overlays (client-only) -->
  <ClientOnly>
    <ChatPopup
      :circle-slug="circleSlug"
      :visible="showChatPopup"
      @close="showChatPopup = false"
    />
    <ChatMobileOverlay
      :visible="showMobileChat"
      :initial-circle-slug="circleSlug"
      :initial-circle-name="detail?.circle.name ?? ''"
      @close="showMobileChat = false"
    />
  </ClientOnly>
</template>

<style scoped>
.chat-entry-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  border-radius: var(--gj-radius-sm);
  border: 1px solid var(--gj-border);
  background: transparent;
  color: var(--gj-primary);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
  position: relative;
  white-space: nowrap;
}

.chat-entry-btn:hover {
  background: var(--gj-hover);
  border-color: var(--gj-primary);
}

.chat-entry-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: var(--gj-danger);
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
}
</style>
