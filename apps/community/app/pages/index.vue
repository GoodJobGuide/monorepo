<script setup lang="ts">
import type { CommunityFeedItem } from '../utils/community'
import { GjEmptyState, GjTabs } from '@goodjob/ui'
import { useGjSeo } from '@goodjob/ui/composables/seo'

import { computed, onActivated, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { fetchCommunityFeedPage } from '../utils/community-api'

useGjSeo({
  title: 'GoodJob.Guide · 职场社区',
  description: '基于地区、行业、板块的信息架构重构的新一代职场社区。',
  canonicalUrl: 'https://community.goodjob.guide',
  siteName: 'GoodJob.Guide · 职场社区',
  jsonLd: [{
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': 'GoodJob.Guide',
    'url': 'https://community.goodjob.guide',
    'potentialAction': {
      '@type': 'SearchAction',
      'target': 'https://community.goodjob.guide/search?q={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  }],
})

definePageMeta({
  layout: 'default',
})

type HomeSort = 'active' | 'latest' | 'recommended'

const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const auth = useCommunityAuth()
const preferences = useCommunityPreferences()
const { t } = useCommunityI18n()

const activeSort = ref<HomeSort>('latest')

const feedItems = ref<CommunityFeedItem[]>([])
const feedNextCursor = ref<string | null>(null)
const feedLoading = ref(false)
const feedError = ref('')
const initialized = ref(false)

// Feed 缓存：返回首页时恢复数据和滚动位置
const feedCache = useState<{ items: CommunityFeedItem[], nextCursor: string | null, sort: HomeSort, scrollTop: number } | null>('community-feed-cache', () => null)

function getMainScrollContainer() {
  if (!import.meta.client)
    return null
  return document.querySelector<HTMLElement>('[data-main-scroll-container="1"]')
}

const sentinelRef = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null

const sortOptions = computed<Array<{ label: string, value: HomeSort }>>(() => [
  { label: t('home.sort.recommended'), value: 'recommended' },
  { label: t('home.sort.latest'), value: 'latest' },
  { label: t('home.sort.active'), value: 'active' },
])

const preferenceData = computed(() => preferences.preferences.value)
const shouldUsePreferenceFeed = computed(() => auth.isLoggedIn.value && activeSort.value === 'recommended')
const feedFilters = computed(() => ({
  cursor: undefined as string | undefined,
  industries: shouldUsePreferenceFeed.value
    ? (preferenceData.value?.industrySlugs ?? [])
    : undefined,
  limit: 12,
  protection: shouldUsePreferenceFeed.value
    ? Boolean(preferenceData.value?.protectionModeEnabled)
    : false,
  regions: shouldUsePreferenceFeed.value
    ? (preferenceData.value?.regionSlugs ?? [])
    : undefined,
  sort: (activeSort.value === 'active' ? 'active' : 'latest') as 'active' | 'latest',
}))

const canLoadMore = computed(() => Boolean(feedNextCursor.value))

const { interactionMap } = useFeedInteractions(feedItems)

function handleHidePost(postId: string) {
  feedItems.value = feedItems.value.filter(item => item.id !== postId)
}

function applyStateFromRoute() {
  const sort = typeof route.query.sort === 'string' ? route.query.sort : ''
  if (sort === 'latest' || sort === 'active' || sort === 'recommended') {
    activeSort.value = sort
    return
  }

  // 兼容旧参数 tab=latest/hot/preference
  const legacyTab = typeof route.query.tab === 'string' ? route.query.tab : ''
  if (legacyTab === 'latest') {
    activeSort.value = 'latest'
    return
  }
  if (legacyTab === 'hot') {
    activeSort.value = 'active'
    return
  }

  activeSort.value = 'latest'
}

async function syncRouteQuery() {
  await navigateTo({
    path: '/',
    query: {
      sort: activeSort.value,
    },
  }, {
    replace: true,
  })
}

async function loadFeed(reset: boolean) {
  if (feedLoading.value) {
    return
  }

  if (reset) {
    feedItems.value = []
    feedNextCursor.value = null
  }

  feedLoading.value = true
  feedError.value = ''
  try {
    const response = await fetchCommunityFeedPage(runtimeConfig.public.gatewayApiBase, {
      ...feedFilters.value,
      cursor: reset ? undefined : feedNextCursor.value ?? undefined,
    })

    // 去重：确保同一筛选条件下不展示相同帖子
    const existingIds = reset ? new Set<string>() : new Set(feedItems.value.map(i => i.id))
    const newItems = response.items.filter(item => !existingIds.has(item.id))

    if (reset) {
      feedItems.value = newItems
    }
    else {
      feedItems.value = [...feedItems.value, ...newItems]
    }
    feedNextCursor.value = response.nextCursor

    // 推荐模式回退：如果偏好筛选无结果，退回到混合展示
    if (reset && shouldUsePreferenceFeed.value && feedItems.value.length === 0 && !feedNextCursor.value) {
      const fallback = await fetchCommunityFeedPage(runtimeConfig.public.gatewayApiBase, {
        cursor: undefined,
        limit: 12,
        sort: 'latest',
      })
      feedItems.value = fallback.items
      feedNextCursor.value = fallback.nextCursor
    }
  }
  catch (error) {
    feedError.value = error instanceof Error ? error.message : t('common.loadFailed')
  }
  finally {
    feedLoading.value = false
  }
}

async function loadMore() {
  if (!canLoadMore.value || feedLoading.value) {
    return
  }
  await loadFeed(false)
}

function handleSortChange(value: string) {
  const sort = value as HomeSort
  if (activeSort.value === sort)
    return
  activeSort.value = sort
  void syncRouteQuery()
}

function setupObserver() {
  if (!import.meta.client || !sentinelRef.value) {
    return
  }

  observer?.disconnect()
  observer = new IntersectionObserver((entries) => {
    const entry = entries[0]
    if (entry?.isIntersecting) {
      void loadMore()
    }
  }, {
    root: document.querySelector('#gj-main-scroll-container') as Element | null,
    rootMargin: '200px 0px',
    threshold: 0,
  })

  observer.observe(sentinelRef.value)
}

function saveFeedState() {
  if (feedItems.value.length === 0)
    return
  feedCache.value = {
    items: feedItems.value,
    nextCursor: feedNextCursor.value,
    sort: activeSort.value,
    scrollTop: getMainScrollContainer()?.scrollTop ?? 0,
  }
}

async function restoreFeedState(): Promise<boolean> {
  const cached = feedCache.value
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

watch(() => route.query, applyStateFromRoute, { immediate: true })

watch(
  [
    activeSort,
    () => auth.isLoggedIn.value,
    () => preferenceData.value?.industrySlugs.join(',') ?? '',
    () => preferenceData.value?.regionSlugs.join(',') ?? '',
    () => preferenceData.value?.protectionModeEnabled ?? false,
  ],
  () => {
    if (!initialized.value) {
      return
    }
    void loadFeed(true)
  },
)

watch(sentinelRef, () => {
  setupObserver()
})

// 从帖子详情页返回后，如果有评论提交，刷新 feed
const feedRefreshSignal = useState('feed-needs-refresh', () => false)

onMounted(async () => {
  await Promise.all([auth.ensureLoaded(), preferences.ensureLoaded()])
  initialized.value = true

  // 从帖子详情返回时优先恢复缓存（包括滚动位置）
  if (feedRefreshSignal.value) {
    feedRefreshSignal.value = false
    feedCache.value = null
    await loadFeed(true)
  }
  else {
    const restored = await restoreFeedState()
    if (!restored) {
      await loadFeed(true)
    }
  }
  setupObserver()
})

onActivated(async () => {
  if (feedRefreshSignal.value) {
    feedRefreshSignal.value = false
    feedCache.value = null
    void loadFeed(true)
  }
  else {
    await restoreFeedState()
  }
})

onBeforeRouteLeave(() => {
  saveFeedState()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})
</script>

<template>
  <section class="sticky top-0 z-20 bg-[var(--gj-bg)]/88 backdrop-blur">
    <GjTabs
      :model-value="activeSort"
      :tabs="sortOptions"
      @update:model-value="handleSortChange"
    />
  </section>

  <div v-if="feedError" class="flex flex-col items-center justify-center px-4 py-16 text-center">
    <i class="fa-solid fa-circle-exclamation mb-4 text-4xl text-[var(--gj-danger)]" />
    <p class="mt-1 text-sm text-[var(--gj-muted)]">
      {{ feedError }}
    </p>
    <button
      type="button"
      class="mt-4 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
      @click="loadFeed(true)"
    >
      {{ t('common.retry') }}
    </button>
  </div>

  <template v-else>
    <template v-for="(post, index) in feedItems" :key="post.id">
      <CommunityFeedCard
        :active-sort="activeSort"
        :initial-disliked="interactionMap[post.id]?.disliked ?? false"
        :initial-liked="interactionMap[post.id]?.liked ?? false"
        :initial-favorited="interactionMap[post.id]?.favorited ?? false"
        :initial-followed="interactionMap[post.id]?.followed ?? false"
        :initial-hidden="interactionMap[post.id]?.hidden ?? false"
        :position="index"
        :post="post"
        @hide="handleHidePost"
      />
      <CircleDiscoveryInline v-if="index === 2 || index === 7" />
    </template>

    <template v-if="(!initialized || feedLoading) && feedItems.length === 0">
      <FeedCardSkeleton v-for="n in 6" :key="n" />
    </template>
    <GjEmptyState
      v-if="initialized && !feedLoading && feedItems.length === 0"
      icon="fa-regular fa-comment-dots"
      :message="t('home.noContent')"
      :action-text="t('home.createPost')"
      @action="navigateTo('/new-post')"
    />
    <BrandLoading v-if="feedLoading && feedItems.length > 0" />
    <div v-if="!feedLoading && !canLoadMore && feedItems.length > 0" class="px-4 py-6 text-center text-xs text-[var(--gj-muted)]">
      {{ t('common.noMore') }}
    </div>
    <div ref="sentinelRef" class="h-1 w-full" />
  </template>
</template>
