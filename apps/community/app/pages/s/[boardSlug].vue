<script setup lang="ts">
import type { CommunityFeedItem } from '../../utils/community'
import { GjTabs } from '@goodjob/ui'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import {
  fetchCommunityFeedPage,
  fetchDiscoveryBoardDetail,
} from '../../utils/community-api'

definePageMeta({
  layout: 'default',
})

const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const { t } = useCommunityI18n()
const boardSlug = computed(() => String(route.params.boardSlug))

const { data: detailData } = await useAsyncData(
  () => `board-detail-${boardSlug.value}`,
  () => fetchDiscoveryBoardDetail(runtimeConfig.public.gatewayApiBase, boardSlug.value),
  { watch: [boardSlug] },
)

const detail = computed(() => detailData.value)

// Set board context for "create post" button in layout
const boardContext = useCurrentBoardContext()
boardContext.setBoard(boardSlug.value)

if (!detail.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Board not found',
  })
}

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
const feedCache = useState<Record<string, { items: CommunityFeedItem[], nextCursor: string | null, sort: FeedSort, scrollTop: number }>>('board-feed-cache', () => ({}))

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
    [boardSlug.value]: {
      items: feedItems.value,
      nextCursor: feedNextCursor.value,
      sort: activeSort.value,
      scrollTop: getMainScrollContainer()?.scrollTop ?? 0,
    },
  }
}

async function restoreFeedState(): Promise<boolean> {
  const cached = feedCache.value[boardSlug.value]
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
      board: boardSlug.value,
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

watch(sentinelRef, () => {
  setupObserver()
})

watch(boardSlug, () => {
  void loadFeed(true)
})

onMounted(async () => {
  const restored = await restoreFeedState()
  if (!restored) {
    await loadFeed(true)
  }
  setupObserver()
})

onBeforeRouteLeave(() => {
  saveFeedState()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})

useSeoMeta({
  title: () => `${detail.value?.board.name} · GoodJob.Guide`,
  description: () => detail.value?.board.description ?? '',
  ogTitle: () => `${detail.value?.board.name} · GoodJob.Guide`,
  ogDescription: () => detail.value?.board.description ?? '',
  ogUrl: () => `https://community.goodjob.guide/s/${boardSlug.value}`,
  ogImage: '/logo.svg',
  ogType: 'website',
  ogSiteName: 'GoodJob.Guide · 职场社区',
  ogLocale: 'zh_CN',
  twitterCard: 'summary',
  twitterTitle: () => `${detail.value?.board.name} · GoodJob.Guide`,
  twitterDescription: () => detail.value?.board.description ?? '',
  twitterImage: '/logo.svg',
})

useHead({
  link: [{ rel: 'canonical', href: () => `https://community.goodjob.guide/s/${boardSlug.value}` }],
  script: [{
    type: 'application/ld+json',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      'name': detail.value?.board.name ?? '',
      'description': detail.value?.board.description ?? '',
      'url': `https://community.goodjob.guide/s/${boardSlug.value}`,
    }),
  }],
})
</script>

<template>
  <section class="border-b border-[var(--gj-divider)] px-4 py-4">
    <p class="text-xs font-semibold uppercase tracking-wide text-[var(--gj-muted)]">
      Board
    </p>
    <h1 class="mt-1 text-2xl font-bold text-[var(--gj-text)]">
      {{ detail?.board.name }}
    </h1>
    <p class="mt-2 text-sm text-[var(--gj-muted)]">
      {{ detail?.board.description || t('boardDetail.noDescription') }}
    </p>
    <div class="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--gj-muted)]">
      <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1">{{ t('common.postCount', { count: detail?.board.postCount ?? 0 }) }}</span>
      <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1">{{ detail?.board.speakingMode === 'anonymous' ? t('boardDetail.anonymousSpeaking') : t('boardDetail.publicSpeaking') }}</span>
    </div>
  </section>

  <AiBoardAggregation v-if="detail?.board.id && boardSlug !== 'community-official'" :board-id="String(detail.board.id)" />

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
      {{ t('boardDetail.noPosts') }}
    </div>
    <BrandLoading v-if="feedLoading && feedItems.length > 0" />
    <div v-if="!feedLoading && !canLoadMore && feedItems.length > 0" class="px-4 py-6 text-center text-xs text-[var(--gj-muted)]">
      {{ t('common.noMore') }}
    </div>
    <div ref="sentinelRef" class="h-1 w-full" />
  </template>
</template>
