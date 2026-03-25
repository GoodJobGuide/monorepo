<script setup lang="ts">
import type { CommunityFeedItem } from '../../utils/community'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import {
  fetchCommunityFeedPage,
  fetchDiscoveryIndustryDetail,
} from '../../utils/community-api'

definePageMeta({
  layout: 'default',
})

const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const { t } = useCommunityI18n()
const industrySlug = computed(() => String(route.params.industrySlug))

type IndustryTab = 'companies' | 'posts' | 'trends'

const activeTab = computed<IndustryTab>(() => {
  const value = route.query.tab
  if (value === 'companies' || value === 'trends')
    return value
  return 'posts'
})

// Header & non-post tab data
const { data: detailData, pending: detailPending, error: detailError } = await useAsyncData(
  () => `industry-detail-${industrySlug.value}`,
  () => fetchDiscoveryIndustryDetail(runtimeConfig.public.gatewayApiBase, industrySlug.value),
  { watch: [industrySlug] },
)

const detail = computed(() => detailData.value)
if (!detail.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Industry not found',
  })
}

// Feed state (client-side, for posts tab)
type FeedSort = 'active' | 'latest'

const activeSort = ref<FeedSort>('latest')
const sortMenuOpen = ref(false)
const sortDropdownRef = ref<HTMLElement | null>(null)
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

const activeSortLabel = computed(() => sortOptions.value.find(option => option.value === activeSort.value)?.label ?? t('home.sort.latest'))
const canLoadMore = computed(() => Boolean(feedNextCursor.value))

// Feed 缓存：返回时恢复数据和滚动位置
const feedCache = useState<Record<string, { items: CommunityFeedItem[], nextCursor: string | null, sort: FeedSort, scrollTop: number }>>('industry-feed-cache', () => ({}))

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
    [industrySlug.value]: {
      items: feedItems.value,
      nextCursor: feedNextCursor.value,
      sort: activeSort.value,
      scrollTop: getMainScrollContainer()?.scrollTop ?? 0,
    },
  }
}

async function restoreFeedState(): Promise<boolean> {
  const cached = feedCache.value[industrySlug.value]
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
      cursor: reset ? undefined : feedNextCursor.value ?? undefined,
      industry: industrySlug.value,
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
  if (activeTab.value !== 'posts' || !canLoadMore.value || feedLoading.value)
    return
  await loadFeed(false)
}

function setSort(nextSort: FeedSort) {
  if (activeSort.value === nextSort) {
    sortMenuOpen.value = false
    return
  }
  activeSort.value = nextSort
  sortMenuOpen.value = false
  void loadFeed(true)
}

function toggleSortMenu() {
  sortMenuOpen.value = !sortMenuOpen.value
}

async function setTab(tab: IndustryTab) {
  await navigateTo({
    path: `/b/${industrySlug.value}`,
    query: { tab: tab === 'posts' ? undefined : tab },
  })
}

function handleDocumentClick(event: MouseEvent) {
  if (!sortMenuOpen.value)
    return
  const target = event.target as Node | null
  if (!target)
    return
  if (sortDropdownRef.value?.contains(target))
    return
  sortMenuOpen.value = false
}

function handleDocumentKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape')
    sortMenuOpen.value = false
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

watch(industrySlug, () => {
  void loadFeed(true)
})

watch(activeTab, (tab) => {
  if (tab === 'posts' && feedItems.value.length === 0 && !feedLoading.value) {
    void loadFeed(true)
  }
})

onMounted(async () => {
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('keydown', handleDocumentKeydown)
  if (activeTab.value === 'posts') {
    const restored = await restoreFeedState()
    if (!restored) {
      await loadFeed(true)
    }
  }
  setupObserver()
})

onBeforeRouteLeave(() => {
  saveFeedState()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('keydown', handleDocumentKeydown)
})

useSeoMeta({
  title: () => `${detail.value?.industry.name} · GoodJob.Guide`,
  description: () => detail.value?.industry.description ?? '',
  ogTitle: () => `${detail.value?.industry.name} · GoodJob.Guide`,
  ogDescription: () => detail.value?.industry.description ?? '',
  ogUrl: () => `https://community.goodjob.guide/b/${industrySlug.value}`,
  ogImage: '/logo.svg',
  ogType: 'website',
  ogSiteName: 'GoodJob.Guide · 职场社区',
  ogLocale: 'zh_CN',
  twitterCard: 'summary',
  twitterTitle: () => `${detail.value?.industry.name} · GoodJob.Guide`,
  twitterDescription: () => detail.value?.industry.description ?? '',
  twitterImage: '/logo.svg',
})

useHead({
  link: [{ rel: 'canonical', href: () => `https://community.goodjob.guide/b/${industrySlug.value}` }],
  script: [{
    type: 'application/ld+json',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      'name': detail.value?.industry.name ?? '',
      'description': detail.value?.industry.description ?? '',
      'url': `https://community.goodjob.guide/b/${industrySlug.value}`,
    }),
  }],
})
</script>

<template>
  <section class="px-4 py-4">
    <p class="text-xs font-semibold uppercase tracking-wide text-[var(--gj-muted)]">
      Industry
    </p>
    <h1 class="mt-1 text-2xl font-bold text-[var(--gj-text)]">
      {{ detail?.industry.name }}
    </h1>
    <p class="mt-2 text-sm text-[var(--gj-muted)]">
      {{ detail?.industry.description || detail?.industry.profile }}
    </p>
    <div class="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--gj-muted)]">
      <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1">{{ t('common.postCount', { count: detail?.industry.postCount ?? 0 }) }}</span>
      <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1">{{ t('common.companyCount', { count: detail?.industry.companyCount ?? 0 }) }}</span>
      <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1">{{ t('common.circleCount', { count: detail?.industry.circleCount ?? 0 }) }}</span>
    </div>
  </section>

  <GjTabs
    :model-value="activeTab"
    :tabs="[{ label: t('industryDetail.tabPosts'), value: 'posts' }, { label: t('industryDetail.tabCompanies'), value: 'companies' }, { label: t('industryDetail.tabTrends'), value: 'trends' }]"
    class="px-4"
    @update:model-value="setTab($event as IndustryTab)"
  />

  <!-- Posts tab -->
  <template v-if="activeTab === 'posts'">
    <section class="sticky top-0 z-20 border-b border-[var(--gj-divider)] bg-[var(--gj-bg)]/88 px-3 py-1.5 backdrop-blur sm:px-4">
      <div ref="sortDropdownRef" class="relative inline-flex items-center">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-[var(--gj-radius-sm)] px-3 py-1.5 text-[12px] font-semibold text-[var(--gj-text)] transition hover:bg-[var(--gj-chip)]"
          @click="toggleSortMenu"
        >
          {{ activeSortLabel }}
          <i class="fa-solid fa-chevron-down text-[9px] text-[var(--gj-muted)] transition-transform" :class="sortMenuOpen ? 'rotate-180' : ''" />
        </button>

        <div
          v-if="sortMenuOpen"
          class="absolute left-0 top-[calc(100%+4px)] z-30 min-w-[120px] overflow-hidden rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] bg-[var(--gj-panel)] py-1 shadow-[var(--gj-shadow-md)]"
        >
          <button
            v-for="option in sortOptions"
            :key="option.value"
            type="button"
            class="block w-full px-3 py-1.5 text-left text-[12px] transition hover:bg-[var(--gj-hover)]"
            :class="activeSort === option.value ? 'font-semibold text-[var(--gj-text)]' : 'text-[var(--gj-muted)]'"
            @click="setSort(option.value)"
          >
            {{ option.label }}
          </button>
        </div>
      </div>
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
        {{ t('industryDetail.noPosts') }}
      </div>
      <BrandLoading v-if="feedLoading && feedItems.length > 0" />
      <div v-if="!feedLoading && !canLoadMore && feedItems.length > 0" class="px-4 py-6 text-center text-xs text-[var(--gj-muted)]">
        {{ t('common.noMore') }}
      </div>
      <div ref="sentinelRef" class="h-1 w-full" />
    </template>
  </template>

  <!-- Companies tab -->
  <template v-else-if="activeTab === 'companies'">
    <BrandLoading v-if="detailPending" />
    <div v-else-if="detailError" class="px-4 py-8 text-sm text-[var(--gj-danger)]">
      {{ t('common.loadFailed') }}
    </div>
    <div v-else-if="!detail?.tabs.companies.length" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
      {{ t('industryDetail.noCompanies') }}
    </div>
    <ul v-else class="grid gap-3 px-4 py-4 sm:grid-cols-2">
      <li v-for="company in detail?.tabs.companies" :key="company.id">
        <NuxtLink :to="`/bc/${company.slug}`" class="block rounded-[var(--gj-radius-lg)] border border-[var(--gj-border)] bg-[var(--gj-elevated)] p-4 transition-colors hover:bg-[var(--gj-hover)]">
          <h3 class="text-sm font-semibold text-[var(--gj-text)]">
            {{ company.name }}
          </h3>
          <p class="mt-1 text-xs text-[var(--gj-muted)]">
            {{ company.summary || t('common.noDescription') }}
          </p>
        </NuxtLink>
      </li>
    </ul>
  </template>

  <!-- Trends tab -->
  <template v-else-if="activeTab === 'trends'">
    <BrandLoading v-if="detailPending" />
    <div v-else-if="detailError" class="px-4 py-8 text-sm text-[var(--gj-danger)]">
      {{ t('common.loadFailed') }}
    </div>
    <article v-else-if="detail?.tabs.info" class="px-4 py-6 text-sm leading-7 text-[var(--gj-text)]">
      {{ detail.tabs.info }}
    </article>
    <div v-else class="px-4 py-8 text-sm text-[var(--gj-muted)]">
      {{ t('industryDetail.noTrends') }}
    </div>
  </template>
</template>
