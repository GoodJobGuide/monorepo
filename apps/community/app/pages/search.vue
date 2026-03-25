<script setup lang="ts">
import type {
  CommunitySearchPostResult,
  CommunitySearchResponse,
  CommunitySearchResultItem,
  CommunitySearchScopeType,
  CommunitySearchSort,
  CommunitySearchTab,
  CommunitySearchTime,
  CommunitySearchType,
} from '../utils/community'
import { useTracker } from '@goodjob/tracker/composable'
import { GjTabs } from '@goodjob/ui'
import { useGjSeo } from '@goodjob/ui/composables/seo'

import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { fetchCommunitySearch } from '../utils/community-api'

useGjSeo({
  title: '搜索 · GoodJob.Guide',
  description: 'GoodJob.Guide 职场社区搜索',
  canonicalUrl: 'https://community.goodjob.guide/search',
  siteName: 'GoodJob.Guide · 职场社区',
  robots: 'noindex',
})

definePageMeta({
  layout: 'default',
})

interface SearchCacheEntry {
  payload: CommunitySearchResponse
  scrollTop: number
}

const runtimeConfig = useRuntimeConfig()
const { t } = useCommunityI18n()
const { track } = useTracker()

const SEARCH_TABS = computed<Array<{ label: string, value: CommunitySearchTab }>>(() => [
  { label: t('search.typePosts'), value: 'posts' },
  { label: t('search.typeCircles'), value: 'circles' },
  { label: t('search.typeCompanies'), value: 'companies' },
  // { label: t('search.typeUsers'), value: 'users' },
])

const SORT_OPTIONS = computed<Array<{ label: string, value: CommunitySearchSort }>>(() => [
  { label: t('search.sortLatest'), value: 'latest' },
  { label: t('search.sortHot'), value: 'hot' },
])

const SEARCH_TYPE_LABEL = computed<Record<CommunitySearchType, string>>(() => ({
  circles: t('search.typeCircles'),
  companies: t('search.typeCompanies'),
  posts: t('search.typePosts'),
  users: t('search.typeUsers'),
}))
const route = useRoute()
const searchCache = useState<Record<string, SearchCacheEntry>>('community-search-result-cache', () => ({}))

const pending = ref(false)
const loadingMore = ref(false)
const errorMessage = ref<string | null>(null)
const responsePayload = ref<CommunitySearchResponse | null>(null)
const resultItems = ref<CommunitySearchResultItem[]>([])
const searchPostItems = computed(() => resultItems.value.filter((item): item is CommunitySearchPostResult => item.type === 'posts'))
const { interactionMap: searchInteractionMap } = useFeedInteractions(searchPostItems)
const nextCursor = ref<string | null>(null)
const sentinelRef = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null

const REGEX_SPECIAL_CHARS = /[.*+?^${}()|[\]\\]/g
const AMP_RE = /&/g
const LT_RE = /</g
const GT_RE = />/g

const keyword = computed(() => typeof route.query.q === 'string' ? route.query.q.trim() : '')

function highlightKeyword(text: string): string {
  if (!keyword.value || !text)
    return text
  const escaped = keyword.value.replace(REGEX_SPECIAL_CHARS, '\\$&')
  const regex = new RegExp(`(${escaped})`, 'gi')
  const safe = text.replace(AMP_RE, '&amp;').replace(LT_RE, '&lt;').replace(GT_RE, '&gt;')
  return safe.replace(regex, '<mark class="gj-search-highlight">$1</mark>')
}
const tab = computed<CommunitySearchTab>(() => {
  const value = route.query.tab
  if (value === 'posts' || value === 'circles' || value === 'companies' || value === 'users') {
    return value
  }
  return 'posts'
})
const sort = computed<CommunitySearchSort>(() => {
  const value = route.query.sort
  if (value === 'latest' || value === 'hot') {
    return value
  }
  return 'latest'
})
const time = computed<CommunitySearchTime>(() => {
  const value = route.query.time
  if (value === 'all' || value === '24h' || value === '7d' || value === '30d' || value === '1y') {
    return value
  }
  return 'all'
})
const scopeType = computed<CommunitySearchScopeType | undefined>(() => {
  const value = route.query.scopeType
  if (value === 'board' || value === 'channel' || value === 'circle' || value === 'company' || value === 'industry' || value === 'region') {
    return value
  }
  return undefined
})
const scopeSlug = computed(() => {
  const value = route.query.scopeSlug ?? route.query.scope
  return typeof value === 'string' ? value : undefined
})

const cacheKey = computed(() => [
  keyword.value,
  tab.value,
  sort.value,
  time.value,
  scopeType.value ?? '',
  scopeSlug.value ?? '',
].join('|'))

const scopeInfo = computed(() => responsePayload.value?.scope ?? null)
const showFullSiteButton = computed(() => Boolean(scopeInfo.value && keyword.value))
const activeCount = computed(() => responsePayload.value?.counts[tab.value as CommunitySearchType] ?? 0)
const _sortLabel = computed(() => SORT_OPTIONS.value.find(o => o.value === sort.value)?.label ?? '')

function createEmptyResponse(): CommunitySearchResponse {
  return {
    counts: {
      circles: 0,
      companies: 0,
      posts: 0,
      users: 0,
    },
    items: [],
    keyword: keyword.value,
    nextCursor: null,
    scope: null,
    sections: {
      circles: [],
      companies: [],
      posts: [],
      users: [],
    },
    sort: sort.value,
    tab: tab.value,
    time: time.value,
  }
}

function getMainScrollContainer() {
  if (!import.meta.client) {
    return null
  }
  return document.querySelector<HTMLElement>('[data-main-scroll-container="1"]')
}

function getMainScrollTop() {
  const container = getMainScrollContainer()
  return container?.scrollTop ?? 0
}

function saveCache() {
  if (!responsePayload.value) {
    return
  }
  searchCache.value[cacheKey.value] = {
    payload: {
      ...responsePayload.value,
      items: resultItems.value,
      nextCursor: nextCursor.value,
      sections: responsePayload.value.sections,
    },
    scrollTop: getMainScrollTop(),
  }
}

async function restoreScrollFromCache() {
  const cached = searchCache.value[cacheKey.value]
  if (!cached) {
    return
  }

  await nextTick()
  const container = getMainScrollContainer()
  if (container) {
    container.scrollTop = cached.scrollTop
  }
}

function applyPayload(payload: CommunitySearchResponse, append = false) {
  responsePayload.value = payload
  nextCursor.value = payload.nextCursor
  if (append) {
    resultItems.value = [...resultItems.value, ...payload.items]
  }
  else {
    resultItems.value = payload.items
  }
}

async function loadSearch(reset = false) {
  if (!keyword.value) {
    responsePayload.value = null
    resultItems.value = []
    nextCursor.value = null
    pending.value = false
    return
  }

  if (reset) {
    const cached = searchCache.value[cacheKey.value]
    if (cached) {
      responsePayload.value = cached.payload
      resultItems.value = cached.payload.items
      nextCursor.value = cached.payload.nextCursor
      pending.value = false
      errorMessage.value = null
      await restoreScrollFromCache()
      return
    }
  }

  if (reset) {
    pending.value = true
  }
  else {
    loadingMore.value = true
  }
  errorMessage.value = null

  try {
    const payload = await fetchCommunitySearch(runtimeConfig.public.gatewayApiBase, {
      cursor: reset ? undefined : nextCursor.value ?? undefined,
      limit: 20,
      q: keyword.value || undefined,
      scopeSlug: scopeSlug.value,
      scopeType: scopeType.value,
      sort: sort.value,
      tab: tab.value,
      time: time.value,
    })
    applyPayload(payload, !reset)
    saveCache()

    if (reset && keyword.value) {
      const totalCount = Object.values(payload.counts).reduce((sum, n) => sum + n, 0)
      if (totalCount > 0) {
        track('search_query', { query: keyword.value, tab: tab.value, totalCount }, 'search')
      }
      else {
        track('search_empty', { query: keyword.value, tab: tab.value }, 'search')
      }
    }
  }
  catch (error) {
    const message = error instanceof Error ? error.message : t('common.loadFailed')
    errorMessage.value = message
    if (!responsePayload.value) {
      responsePayload.value = createEmptyResponse()
      resultItems.value = []
      nextCursor.value = null
    }
  }
  finally {
    pending.value = false
    loadingMore.value = false
  }
}

async function setTab(value: string) {
  const nextTab = value as CommunitySearchTab
  if (tab.value === nextTab)
    return

  saveCache()
  await navigateTo({
    path: '/search',
    query: {
      ...route.query,
      tab: nextTab === 'posts' ? undefined : nextTab,
    },
  })
}

async function setSort(value: string) {
  const nextSort = value as CommunitySearchSort
  if (sort.value === nextSort)
    return

  saveCache()
  await navigateTo({
    path: '/search',
    query: {
      ...route.query,
      sort: nextSort === 'latest' ? undefined : nextSort,
    },
  })
}

async function loadWholeSite() {
  if (!keyword.value) {
    return
  }

  saveCache()
  await navigateTo({
    path: '/search',
    query: {
      q: keyword.value,
      tab: tab.value === 'posts' ? undefined : tab.value,
    },
  })
}

function setupObserver() {
  if (!import.meta.client || !sentinelRef.value) {
    return
  }
  observer?.disconnect()
  observer = new IntersectionObserver((entries) => {
    if (entries[0]?.isIntersecting && nextCursor.value && !loadingMore.value && !pending.value) {
      void loadSearch(false)
    }
  }, {
    root: getMainScrollContainer(),
    rootMargin: '200px 0px',
    threshold: 0,
  })
  observer.observe(sentinelRef.value)
}

watch(
  () => [keyword.value, tab.value, sort.value, time.value, scopeType.value, scopeSlug.value] as const,
  async () => {
    await loadSearch(true)
    await nextTick()
    setupObserver()
  },
  {
    immediate: true,
  },
)

watch(sentinelRef, () => {
  setupObserver()
})

onBeforeRouteLeave(() => {
  saveCache()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})
</script>

<template>
  <!-- Scope hint -->
  <div v-if="scopeInfo" class="px-4 pt-3 text-xs text-[var(--gj-muted)]">
    {{ t('search.scopeHint', { name: scopeInfo.name }) }}
  </div>

  <!-- Content type tabs -->
  <GjTabs
    :model-value="tab"
    :tabs="SEARCH_TABS"
    class="px-4"
    @update:model-value="setTab"
  />

  <!-- Sort tabs -->
  <section class="sticky top-0 z-20 bg-[var(--gj-bg)]/88 px-3 backdrop-blur sm:px-4">
    <GjTabs
      :model-value="sort"
      :tabs="SORT_OPTIONS"
      no-border
      size="sm"
      @update:model-value="setSort"
    />
  </section>

  <!-- No keyword -->
  <section v-if="!keyword" class="flex flex-col items-center justify-center px-4 py-16 text-center">
    <i class="fa-solid fa-magnifying-glass mb-4 text-4xl text-[var(--gj-muted)]" />
    <p class="text-base font-semibold text-[var(--gj-text)]">
      {{ t('search.enterKeyword') }}
    </p>
    <p class="mt-1 text-sm text-[var(--gj-muted)]">
      {{ t('search.searchHint') }}
    </p>
  </section>

  <!-- Loading -->
  <BrandLoading v-else-if="pending" />

  <!-- Error -->
  <div v-else-if="errorMessage" class="flex flex-col items-center justify-center px-4 py-16 text-center">
    <i class="fa-solid fa-circle-exclamation mb-4 text-4xl text-[var(--gj-danger)]" />
    <p class="text-base font-semibold text-[var(--gj-text)]">
      {{ t('search.failed') }}
    </p>
    <p class="mt-1 text-sm text-[var(--gj-muted)]">
      {{ errorMessage }}
    </p>
    <button
      type="button"
      class="mt-4 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
      @click="loadSearch(true)"
    >
      {{ t('common.retry') }}
    </button>
  </div>

  <!-- Results -->
  <section v-else class="px-4 py-3">
    <!-- Empty state -->
    <div v-if="resultItems.length === 0" class="flex flex-col items-center justify-center py-12 text-center">
      <i class="fa-regular fa-face-meh mb-4 text-5xl text-[var(--gj-muted)]" />
      <p class="text-base font-semibold text-[var(--gj-text)]">
        {{ t('search.noResults', { keyword }) }}
      </p>
      <p class="mt-1.5 text-sm text-[var(--gj-muted)]">
        {{ t('search.tryDifferent') }}
      </p>
      <button
        v-if="showFullSiteButton"
        type="button"
        class="mt-4 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
        @click="loadWholeSite"
      >
        {{ t('search.searchAll') }}
      </button>
      <button
        v-else
        type="button"
        class="mt-4 rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-5 py-2 text-xs font-semibold text-[var(--gj-text)] transition-colors hover:bg-[var(--gj-hover)]"
        @click="navigateTo('/search')"
      >
        {{ t('search.adjustSearch') }}
      </button>
    </div>

    <!-- Result list -->
    <template v-else>
      <p class="mb-2 text-xs text-[var(--gj-muted)]">
        {{ t('search.resultCount', { type: SEARCH_TYPE_LABEL[tab as CommunitySearchType], count: activeCount }) }}
      </p>

      <div>
        <template v-for="item in resultItems" :key="`${item.type}-${item.id}`">
          <CommunityFeedCard
            v-if="item.type === 'posts'"
            :post="item"
            :initial-liked="searchInteractionMap[item.id]?.liked ?? false"
            :initial-disliked="searchInteractionMap[item.id]?.disliked ?? false"
            :initial-favorited="searchInteractionMap[item.id]?.favorited ?? false"
            :initial-followed="searchInteractionMap[item.id]?.followed ?? false"
            :initial-hidden="searchInteractionMap[item.id]?.hidden ?? false"
          />
          <NuxtLink
            v-else
            :to="item.href"
            class="gj-main-card block px-3 py-3 transition-colors hover:bg-[var(--gj-hover)] sm:px-4"
          >
            <template v-if="item.type === 'users'">
              <!-- eslint-disable-next-line vue/no-v-html -->
              <p class="text-[15px] font-semibold leading-snug text-[var(--gj-text)]" v-html="highlightKeyword(item.name)" />
              <p class="text-xs text-[var(--gj-muted)]">
                @{{ item.slug }}
              </p>
              <!-- eslint-disable-next-line vue/no-v-html -->
              <p v-if="item.description" class="mt-1 line-clamp-2 text-[13px] text-[var(--gj-muted)]" v-html="highlightKeyword(item.description)" />
            </template>
            <template v-else>
              <!-- eslint-disable-next-line vue/no-v-html -->
              <p class="text-[15px] font-semibold leading-snug text-[var(--gj-text)]" v-html="highlightKeyword(item.name)" />
              <!-- eslint-disable-next-line vue/no-v-html -->
              <p v-if="item.description" class="mt-1 line-clamp-2 text-[13px] text-[var(--gj-muted)]" v-html="highlightKeyword(item.description)" />
            </template>
          </NuxtLink>
        </template>
      </div>

      <BrandLoading v-if="loadingMore" />
      <p v-else-if="!nextCursor && resultItems.length > 0" class="py-5 text-center text-xs text-[var(--gj-muted)]">
        {{ t('search.noMoreResults') }}
      </p>
      <div ref="sentinelRef" class="h-1 w-full" />
    </template>
  </section>
</template>

<style scoped>
:deep(.gj-search-highlight) {
  background: var(--gj-primary-lighter);
  color: var(--gj-primary-dark);
  padding: 0 2px;
  border-radius: 2px;
}
</style>
