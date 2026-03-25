<script setup lang="ts">
import { useGjSeo } from '@goodjob/ui/composables/seo'

import { computed } from 'vue'
import { fetchDiscoveryIndustries } from '../utils/community-api'

useGjSeo({
  title: '行业列表 · GoodJob.Guide',
  description: '浏览 GoodJob.Guide 社区所有行业。',
  canonicalUrl: 'https://community.goodjob.guide/industries',
  siteName: 'GoodJob.Guide · 职场社区',
  jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', 'name': '行业列表', 'url': 'https://community.goodjob.guide/industries' },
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
const parent = computed(() => {
  const value = route.query.parent
  return typeof value === 'string' ? value : ''
})

const [parentListAsync, industryListAsync] = await Promise.all([
  useAsyncData('discovery-industries-parent-list', () => fetchDiscoveryIndustries(
    runtimeConfig.public.gatewayApiBase,
    { limit: 240, parent: 'root' },
  )),
  useAsyncData(
    () => `discovery-industries-${sort.value}-${search.value}-${parent.value}`,
    () => fetchDiscoveryIndustries(runtimeConfig.public.gatewayApiBase, {
      limit: 240,
      parent: parent.value || undefined,
      search: search.value || undefined,
      sort: sort.value,
    }),
    {
      watch: [sort, search, parent],
    },
  ),
])

const parentIndustries = computed(() => parentListAsync.data.value ?? [])
const industries = computed(() => industryListAsync.data.value ?? [])
const pending = computed(() => industryListAsync.pending.value)
const error = computed(() => industryListAsync.error.value)

async function setSort(nextSort: 'active' | 'hot' | 'latest' | 'posts') {
  await navigateTo({
    path: '/industries',
    query: {
      parent: parent.value || undefined,
      search: search.value || undefined,
      sort: nextSort === 'hot' ? undefined : nextSort,
    },
  })
}

async function setParent(nextParent: string) {
  await navigateTo({
    path: '/industries',
    query: {
      parent: nextParent || undefined,
      search: search.value || undefined,
      sort: sort.value === 'hot' ? undefined : sort.value,
    },
  })
}
</script>

<template>
  <section class="border-b border-[var(--gj-divider)] px-4 py-4">
    <p class="text-xs font-semibold uppercase tracking-wide text-[var(--gj-muted)]">
      Industries
    </p>
    <h1 class="mt-1 text-2xl font-bold text-[var(--gj-text)]">
      {{ t('industries.title') }}
    </h1>
    <p class="mt-2 text-sm text-[var(--gj-muted)]">
      {{ t('industries.desc') }}
    </p>

    <nav class="mt-4 flex items-center border-b border-[var(--gj-divider)]">
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="parent === '' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setParent('')">
        {{ t('industries.filterAll') }}
        <span v-if="parent === ''" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="parent === 'root' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setParent('root')">
        {{ t('industries.filterTop') }}
        <span v-if="parent === 'root'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button
        v-for="item in parentIndustries.slice(0, 8)"
        :key="item.id"
        type="button"
        class="relative px-4 pb-2.5 pt-1 text-sm transition-colors"
        :class="parent === item.slug ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'"
        @click="setParent(item.slug)"
      >
        {{ item.name }}
        <span v-if="parent === item.slug" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
    </nav>

    <nav class="mt-3 flex items-center border-b border-[var(--gj-divider)]">
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'hot' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('hot')">
        {{ t('industries.sortHot') }}
        <span v-if="sort === 'hot'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'latest' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('latest')">
        {{ t('industries.sortActive') }}
        <span v-if="sort === 'latest'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'posts' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('posts')">
        {{ t('industries.sortPosts') }}
        <span v-if="sort === 'posts'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'active' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('active')">
        {{ t('industries.sortActivity') }}
        <span v-if="sort === 'active'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
    </nav>
  </section>

  <BrandLoading v-if="pending" />
  <div v-else-if="error" class="px-4 py-8 text-sm text-[var(--gj-danger)]">
    {{ t('industries.failed') }}
  </div>
  <div v-else-if="industries.length === 0" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
    {{ t('industries.empty') }}
  </div>
  <ul v-else class="grid gap-3 px-4 py-4 sm:grid-cols-2">
    <li v-for="industry in industries" :key="industry.id">
      <NuxtLink :to="`/b/${industry.slug}`" class="block rounded-[var(--gj-radius-lg)] border border-[var(--gj-border)] bg-[var(--gj-elevated)] p-4 transition-colors hover:bg-[var(--gj-hover)]">
        <h2 class="text-base font-semibold text-[var(--gj-text)]">
          {{ industry.name }}
        </h2>
        <p class="mt-1 line-clamp-2 text-sm text-[var(--gj-muted)]">
          {{ industry.description || t('common.noDescription') }}
        </p>
        <div class="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--gj-muted)]">
          <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2 py-1">{{ t('common.postCount', { count: industry.postCount }) }}</span>
          <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2 py-1">{{ t('common.companyCount', { count: industry.companyCount }) }}</span>
          <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2 py-1">{{ t('common.circleCount', { count: industry.circleCount }) }}</span>
        </div>
      </NuxtLink>
    </li>
  </ul>
</template>
