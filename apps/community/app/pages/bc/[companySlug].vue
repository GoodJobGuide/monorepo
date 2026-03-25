<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import {
  fetchCommunityBootstrap,
  fetchDiscoveryCompanyDetail,
  fetchDiscoveryTags,
} from '../../utils/community-api'

definePageMeta({
  layout: 'default',
})

const route = useRoute()
const runtimeConfig = useRuntimeConfig()

useScrollRestore()
const { t } = useCommunityI18n()
const companySlug = computed(() => String(route.params.companySlug))

const activeTab = computed(() => {
  const value = route.query.tab
  if (value === 'interview' || value === 'discussion' || value === 'circles' || value === 'info') {
    return value
  }
  return 'posts'
})
const sort = computed(() => {
  const value = route.query.sort
  if (value === 'hot' || value === 'latest') {
    return value
  }
  return 'latest'
})
const board = computed(() => typeof route.query.board === 'string' ? route.query.board : '')
const tag = computed(() => typeof route.query.tag === 'string' ? route.query.tag : '')
const searchKeyword = computed(() => typeof route.query.q === 'string' ? route.query.q.trim() : '')
const scopedSearchInput = ref(searchKeyword.value)

const [{ data: bootstrap }, { data: tags }, detailAsync] = await Promise.all([
  useAsyncData('company-detail-bootstrap', () => fetchCommunityBootstrap(runtimeConfig.public.gatewayApiBase)),
  useAsyncData('company-detail-tags', () => fetchDiscoveryTags(runtimeConfig.public.gatewayApiBase)),
  useAsyncData(
    () => `company-detail-${companySlug.value}-${activeTab.value}-${sort.value}-${board.value}-${tag.value}-${searchKeyword.value}`,
    () => fetchDiscoveryCompanyDetail(runtimeConfig.public.gatewayApiBase, companySlug.value, {
      board: board.value || undefined,
      search: searchKeyword.value || undefined,
      sort: sort.value,
      tag: tag.value || undefined,
    }),
    {
      watch: [companySlug, activeTab, sort, board, tag, searchKeyword],
    },
  ),
])

const detail = computed(() => detailAsync.data.value)
if (!detail.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Company not found',
  })
}

const boards = computed(() => bootstrap.value?.boards ?? [])
const tagItems = computed(() => tags.value ?? [])
const posts = computed(() => {
  if (!detail.value) {
    return []
  }
  if (activeTab.value === 'interview') {
    return detail.value.tabs.interviewPosts
  }
  if (activeTab.value === 'discussion') {
    return detail.value.tabs.discussions
  }
  return detail.value.tabs.allPosts
})

const { interactionMap } = useFeedInteractions(posts)

function handleHidePost(_postId: string) {
  void refreshNuxtData(`company-detail-${companySlug.value}`)
}

async function setTab(tab: 'circles' | 'discussion' | 'info' | 'interview' | 'posts') {
  await navigateTo({
    path: `/bc/${companySlug.value}`,
    query: {
      ...route.query,
      tab: tab === 'posts' ? undefined : tab,
    },
  })
}

async function setSort(nextSort: 'hot' | 'latest') {
  await navigateTo({
    path: `/bc/${companySlug.value}`,
    query: {
      ...route.query,
      sort: nextSort === 'latest' ? undefined : nextSort,
    },
  })
}

async function setFilter(type: 'board' | 'tag', value: string) {
  await navigateTo({
    path: `/bc/${companySlug.value}`,
    query: {
      ...route.query,
      [type]: value || undefined,
    },
  })
}

async function submitScopedSearch() {
  await navigateTo({
    path: `/bc/${companySlug.value}`,
    query: {
      ...route.query,
      q: scopedSearchInput.value.trim() || undefined,
    },
  })
}

async function searchWholeSite() {
  if (!searchKeyword.value) {
    return
  }
  await navigateTo({
    path: '/search',
    query: {
      q: searchKeyword.value,
    },
  })
}

watch(searchKeyword, (value) => {
  scopedSearchInput.value = value
}, {
  immediate: true,
})

useSeoMeta({
  title: () => `${detail.value?.company.name} · GoodJob.Guide`,
  description: () => detail.value?.company.summary ?? '',
  ogTitle: () => `${detail.value?.company.name} · GoodJob.Guide`,
  ogDescription: () => detail.value?.company.summary ?? '',
  ogUrl: () => `https://community.goodjob.guide/bc/${companySlug.value}`,
  ogImage: () => detail.value?.company.logoUrl ?? '/logo.svg',
  ogType: 'website',
  ogSiteName: 'GoodJob.Guide · 职场社区',
  ogLocale: 'zh_CN',
  twitterCard: 'summary',
  twitterTitle: () => `${detail.value?.company.name} · GoodJob.Guide`,
  twitterDescription: () => detail.value?.company.summary ?? '',
  twitterImage: () => detail.value?.company.logoUrl ?? '/logo.svg',
})

useHead({
  link: [{ rel: 'canonical', href: () => `https://community.goodjob.guide/bc/${companySlug.value}` }],
  script: [{
    type: 'application/ld+json',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      'name': detail.value?.company.name ?? '',
      'description': detail.value?.company.summary ?? '',
      'url': `https://community.goodjob.guide/bc/${companySlug.value}`,
    }),
  }],
})
</script>

<template>
  <section class="border-b border-[var(--gj-divider)] px-4 py-4">
    <p class="text-xs font-semibold uppercase tracking-wide text-[var(--gj-muted)]">
      Company
    </p>
    <div class="mt-1 flex items-center gap-3">
      <img :src="detail?.company.logoUrl || '/logo.svg'" :alt="detail?.company.name" class="h-12 w-12 rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-panel)] object-cover">
      <div>
        <h1 class="text-2xl font-bold text-[var(--gj-text)]">
          {{ detail?.company.name }}
        </h1>
        <p class="text-xs text-[var(--gj-muted)]">
          {{ detail?.company.industryNames.join(' / ') || t('companyDetail.noIndustry') }}
        </p>
      </div>
    </div>
    <p class="mt-2 text-sm text-[var(--gj-muted)]">
      {{ detail?.company.summary || detail?.company.profile }}
    </p>
    <div class="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--gj-muted)]">
      <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1">{{ t('common.postCount', { count: detail?.company.postCount ?? 0 }) }}</span>
      <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-1">{{ detail?.company.regionNames.join(' / ') || t('companyDetail.noRegion') }}</span>
    </div>

    <div class="mt-4 flex flex-wrap items-center gap-2 text-xs">
      <button type="button" class="rounded-[var(--gj-radius-sm)] px-3 py-1.5" :class="activeTab === 'posts' ? 'bg-[var(--gj-primary)] text-white' : 'bg-[var(--gj-chip)]'" @click="setTab('posts')">
        {{ t('companyDetail.tabAll') }}
      </button>
      <button type="button" class="rounded-[var(--gj-radius-sm)] px-3 py-1.5" :class="activeTab === 'interview' ? 'bg-[var(--gj-primary)] text-white' : 'bg-[var(--gj-chip)]'" @click="setTab('interview')">
        {{ t('companyDetail.tabInterviews') }}
      </button>
      <button type="button" class="rounded-[var(--gj-radius-sm)] px-3 py-1.5" :class="activeTab === 'discussion' ? 'bg-[var(--gj-primary)] text-white' : 'bg-[var(--gj-chip)]'" @click="setTab('discussion')">
        {{ t('companyDetail.tabDiscussion') }}
      </button>
      <button type="button" class="rounded-[var(--gj-radius-sm)] px-3 py-1.5" :class="activeTab === 'circles' ? 'bg-[var(--gj-primary)] text-white' : 'bg-[var(--gj-chip)]'" @click="setTab('circles')">
        {{ t('companyDetail.tabCircles') }}
      </button>
      <button type="button" class="rounded-[var(--gj-radius-sm)] px-3 py-1.5" :class="activeTab === 'info' ? 'bg-[var(--gj-primary)] text-white' : 'bg-[var(--gj-chip)]'" @click="setTab('info')">
        {{ t('companyDetail.tabInfo') }}
      </button>
    </div>

    <form class="mt-3 flex flex-wrap items-center gap-2" @submit.prevent="submitScopedSearch">
      <label class="flex flex-1 items-center rounded-[var(--gj-radius-md)] border border-[var(--gj-border)] bg-[var(--gj-elevated)] px-3 py-2 text-xs">
        <i class="fa-solid fa-magnifying-glass mr-2 text-[10px] text-[var(--gj-muted)]" />
        <input
          v-model="scopedSearchInput"
          type="search"
          class="w-full bg-transparent text-xs outline-none placeholder:text-[var(--gj-muted)]"
          :placeholder="t('companyDetail.searchPlaceholder', { name: detail?.company.name ?? '' })"
        >
      </label>
      <button type="submit" class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-3 py-1.5 text-xs font-semibold text-white">
        {{ t('companyDetail.search') }}
      </button>
      <button
        v-if="searchKeyword"
        type="button"
        class="rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-3 py-1.5 text-xs"
        @click="searchWholeSite"
      >
        {{ t('companyDetail.searchAll') }}
      </button>
    </form>
    <p v-if="searchKeyword" class="mt-2 text-xs text-[var(--gj-muted)]">
      {{ t('companyDetail.searchScope', { name: detail?.company.name ?? '' }) }}
    </p>

    <div v-if="activeTab === 'posts' || activeTab === 'interview' || activeTab === 'discussion'" class="mt-3 grid gap-2 text-xs md:grid-cols-3">
      <GjSelect
        :model-value="board"
        :options="[{ label: t('companyDetail.filterAll'), value: '' }, ...boards.map(b => ({ label: b.name, value: b.slug }))]"
        variant="form"
        :label="t('companyDetail.filterBoard')"
        size="sm"
        @update:model-value="setFilter('board', $event)"
      />
      <GjSelect
        :model-value="tag"
        :options="[{ label: t('companyDetail.filterAll'), value: '' }, ...tagItems.map(tg => ({ label: tg.name, value: tg.slug }))]"
        variant="form"
        :label="t('companyDetail.filterTag')"
        size="sm"
        @update:model-value="setFilter('tag', $event)"
      />
      <GjSelect
        :model-value="sort"
        :options="[{ label: t('companyDetail.sortLatest'), value: 'latest' }, { label: t('companyDetail.sortHot'), value: 'hot' }]"
        variant="form"
        :label="t('companyDetail.filterSort')"
        size="sm"
        @update:model-value="setSort($event as 'hot' | 'latest')"
      />
    </div>
  </section>

  <BrandLoading v-if="detailAsync.pending" />
  <div v-else-if="detailAsync.error" class="px-4 py-8 text-sm text-[var(--gj-danger)]">
    {{ t('common.loadFailed') }}
  </div>
  <template v-else-if="activeTab === 'circles'">
    <div v-if="detail?.tabs.circles.length === 0" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
      {{ t('companyDetail.noCircles') }}
    </div>
    <ul v-else class="grid gap-3 px-4 py-4 sm:grid-cols-2">
      <li v-for="circle in detail?.tabs.circles" :key="circle.id">
        <NuxtLink :to="`/c/${circle.slug}`" class="block rounded-[var(--gj-radius-lg)] border border-[var(--gj-border)] bg-[var(--gj-elevated)] p-4 transition-colors hover:bg-[var(--gj-hover)]">
          <div class="flex items-center gap-2.5">
            <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--gj-primary)] text-white">
              <img v-if="circle.icon && circle.icon.startsWith('http')" :src="circle.icon" :alt="circle.name" class="h-full w-full object-cover">
              <span v-else-if="circle.icon && circle.icon.charCodeAt(0) > 127" class="text-base leading-none">{{ circle.icon }}</span>
              <span v-else class="text-sm font-bold">{{ circle.name.slice(0, 1) }}</span>
            </div>
            <h3 class="truncate text-sm font-semibold text-[var(--gj-text)]">
              {{ circle.name }}
            </h3>
          </div>
          <p class="mt-2 text-xs text-[var(--gj-muted)]">
            {{ circle.summary || t('common.noDescription') }}
          </p>
        </NuxtLink>
      </li>
    </ul>
  </template>
  <article v-else-if="activeTab === 'info'" class="px-4 py-6 text-sm leading-7 text-[var(--gj-text)]">
    {{ detail?.tabs.info }}
  </article>
  <div v-else-if="posts.length === 0" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
    {{ t('companyDetail.noPosts') }}
  </div>
  <CommunityFeedCard
    v-for="(post, index) in posts"
    v-else
    :key="post.id"
    :initial-liked="interactionMap[post.id]?.liked ?? false"
    :initial-disliked="interactionMap[post.id]?.disliked ?? false"
    :initial-favorited="interactionMap[post.id]?.favorited ?? false"
    :initial-followed="interactionMap[post.id]?.followed ?? false"
    :initial-hidden="interactionMap[post.id]?.hidden ?? false"
    :position="index"
    :post="post"
    @hide="handleHidePost"
  />
</template>
