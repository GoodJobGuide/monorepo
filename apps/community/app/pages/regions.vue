<script setup lang="ts">
import { useGjSeo } from '@goodjob/ui/composables/seo'

import { computed } from 'vue'
import { fetchDiscoveryRegions } from '../utils/community-api'

useGjSeo({
  title: '地区列表 · GoodJob.Guide',
  description: '浏览 GoodJob.Guide 社区所有地区。',
  canonicalUrl: 'https://community.goodjob.guide/regions',
  siteName: 'GoodJob.Guide · 职场社区',
  jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', 'name': '地区列表', 'url': 'https://community.goodjob.guide/regions' },
})

definePageMeta({
  layout: 'default',
})

const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const { t } = useCommunityI18n()

useScrollRestore()

const sort = computed(() => {
  const value = route.query.sort
  if (value === 'active' || value === 'latest' || value === 'posts' || value === 'hot') {
    return value
  }
  return 'hot'
})
const search = computed(() => {
  const value = route.query.search
  return typeof value === 'string' ? value : ''
})
const level = computed(() => {
  const value = route.query.level
  return typeof value === 'string' ? value : ''
})

const { data, pending, error } = await useAsyncData(
  () => `discovery-regions-${sort.value}-${search.value}-${level.value}`,
  () => fetchDiscoveryRegions(runtimeConfig.public.gatewayApiBase, {
    level: level.value || undefined,
    limit: 300,
    search: search.value || undefined,
    sort: sort.value,
  }),
  {
    watch: [sort, search, level],
  },
)

const regions = computed(() => data.value ?? [])

async function setSort(nextSort: 'active' | 'hot' | 'latest' | 'posts') {
  await navigateTo({
    path: '/regions',
    query: {
      level: level.value || undefined,
      search: search.value || undefined,
      sort: nextSort === 'hot' ? undefined : nextSort,
    },
  })
}

async function setLevel(nextLevel: string) {
  await navigateTo({
    path: '/regions',
    query: {
      level: nextLevel || undefined,
      search: search.value || undefined,
      sort: sort.value === 'hot' ? undefined : sort.value,
    },
  })
}
</script>

<template>
  <section class="border-b border-[var(--gj-divider)] px-4 py-4">
    <p class="text-xs font-semibold uppercase tracking-wide text-[var(--gj-muted)]">
      Regions
    </p>
    <h1 class="mt-1 text-2xl font-bold text-[var(--gj-text)]">
      {{ t('regions.title') }}
    </h1>
    <p class="mt-2 text-sm text-[var(--gj-muted)]">
      {{ t('regions.desc') }}
    </p>

    <nav class="mt-4 flex items-center border-b border-[var(--gj-divider)]">
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="level === '' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setLevel('')">
        {{ t('regions.filterAll') }}
        <span v-if="level === ''" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="level === 'country' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setLevel('country')">
        {{ t('regions.filterCountry') }}
        <span v-if="level === 'country'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="level === 'province' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setLevel('province')">
        {{ t('regions.filterProvince') }}
        <span v-if="level === 'province'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="level === 'city' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setLevel('city')">
        {{ t('regions.filterCity') }}
        <span v-if="level === 'city'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
    </nav>

    <nav class="mt-3 flex items-center border-b border-[var(--gj-divider)]">
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'hot' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('hot')">
        {{ t('regions.sortHot') }}
        <span v-if="sort === 'hot'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'latest' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('latest')">
        {{ t('regions.sortActive') }}
        <span v-if="sort === 'latest'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'posts' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('posts')">
        {{ t('regions.sortPosts') }}
        <span v-if="sort === 'posts'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'active' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('active')">
        {{ t('regions.sortActivity') }}
        <span v-if="sort === 'active'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
    </nav>
  </section>

  <BrandLoading v-if="pending" />
  <div v-else-if="error" class="px-4 py-8 text-sm text-[var(--gj-danger)]">
    {{ t('regions.failed') }}
  </div>
  <div v-else-if="regions.length === 0" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
    {{ t('regions.empty') }}
  </div>
  <ul v-else class="grid gap-3 px-4 py-4 sm:grid-cols-2">
    <li v-for="region in regions" :key="region.id">
      <NuxtLink :to="`/r/${region.slug}`" class="block rounded-[var(--gj-radius-lg)] border border-[var(--gj-border)] bg-[var(--gj-elevated)] p-4 transition-colors hover:bg-[var(--gj-hover)]">
        <div class="mb-2 flex items-center justify-between">
          <h2 class="text-base font-semibold text-[var(--gj-text)]">
            {{ region.name }}
          </h2>
          <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2 py-1 text-[11px] capitalize">
            {{ region.level }}
          </span>
        </div>
        <div class="flex flex-wrap items-center gap-2 text-xs text-[var(--gj-muted)]">
          <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2 py-1">{{ t('common.postCount', { count: region.postCount }) }}</span>
          <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2 py-1">{{ t('common.companyCount', { count: region.companyCount }) }}</span>
          <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2 py-1">{{ t('common.circleCount', { count: region.circleCount }) }}</span>
        </div>
      </NuxtLink>
    </li>
  </ul>
</template>
