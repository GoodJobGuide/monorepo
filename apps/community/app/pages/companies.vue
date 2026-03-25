<script setup lang="ts">
import { useGjSeo } from '@goodjob/ui/composables/seo'

import { computed } from 'vue'
import { fetchCommunityBootstrap, fetchDiscoveryCompanies } from '../utils/community-api'

useGjSeo({
  title: '公司列表 · GoodJob.Guide',
  description: '浏览 GoodJob.Guide 社区所有公司。',
  canonicalUrl: 'https://community.goodjob.guide/companies',
  siteName: 'GoodJob.Guide · 职场社区',
  jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', 'name': '公司列表', 'url': 'https://community.goodjob.guide/companies' },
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
const industry = computed(() => {
  const value = route.query.industry
  return typeof value === 'string' ? value : ''
})
const region = computed(() => {
  const value = route.query.region
  return typeof value === 'string' ? value : ''
})

const [{ data: bootstrap }, listAsync] = await Promise.all([
  useAsyncData('company-list-bootstrap', () => fetchCommunityBootstrap(runtimeConfig.public.gatewayApiBase)),
  useAsyncData(
    () => `discovery-companies-${sort.value}-${search.value}-${industry.value}-${region.value}`,
    () => fetchDiscoveryCompanies(runtimeConfig.public.gatewayApiBase, {
      industry: industry.value || undefined,
      limit: 180,
      region: region.value || undefined,
      search: search.value || undefined,
      sort: sort.value,
    }),
    {
      watch: [sort, search, industry, region],
    },
  ),
])

const companies = computed(() => listAsync.data.value ?? [])
const pending = computed(() => listAsync.pending.value)
const error = computed(() => listAsync.error.value)
const industries = computed(() => bootstrap.value?.industries ?? [])
const regions = computed(() => bootstrap.value?.regions ?? [])

async function setSort(nextSort: 'active' | 'hot' | 'latest' | 'posts') {
  await navigateTo({
    path: '/companies',
    query: {
      industry: industry.value || undefined,
      region: region.value || undefined,
      search: search.value || undefined,
      sort: nextSort === 'hot' ? undefined : nextSort,
    },
  })
}

async function setIndustry(nextIndustry: string) {
  await navigateTo({
    path: '/companies',
    query: {
      industry: nextIndustry || undefined,
      region: region.value || undefined,
      search: search.value || undefined,
      sort: sort.value === 'hot' ? undefined : sort.value,
    },
  })
}

async function setRegion(nextRegion: string) {
  await navigateTo({
    path: '/companies',
    query: {
      industry: industry.value || undefined,
      region: nextRegion || undefined,
      search: search.value || undefined,
      sort: sort.value === 'hot' ? undefined : sort.value,
    },
  })
}
</script>

<template>
  <section class="px-4 pt-4">
    <h1 class="text-[16px] font-bold text-[var(--gj-text)]">
      {{ t('companies.title') }}
    </h1>

    <nav class="mt-4 flex items-center border-b border-[var(--gj-divider)]">
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="industry === '' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setIndustry('')">
        {{ t('companies.allIndustries') }}
        <span v-if="industry === ''" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button
        v-for="item in industries.slice(0, 8)"
        :key="item.id"
        type="button"
        class="relative px-4 pb-2.5 pt-1 text-sm transition-colors"
        :class="industry === item.slug ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'"
        @click="setIndustry(item.slug)"
      >
        {{ item.name }}
        <span v-if="industry === item.slug" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
    </nav>

    <nav class="mt-3 flex items-center border-b border-[var(--gj-divider)]">
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="region === '' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setRegion('')">
        {{ t('companies.allRegions') }}
        <span v-if="region === ''" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button
        v-for="item in regions.slice(0, 8)"
        :key="item.id"
        type="button"
        class="relative px-4 pb-2.5 pt-1 text-sm transition-colors"
        :class="region === item.slug ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'"
        @click="setRegion(item.slug)"
      >
        {{ item.name }}
        <span v-if="region === item.slug" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
    </nav>

    <nav class="mt-3 flex items-center border-b border-[var(--gj-divider)]">
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'hot' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('hot')">
        {{ t('companies.sortHot') }}
        <span v-if="sort === 'hot'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'latest' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('latest')">
        {{ t('companies.sortActive') }}
        <span v-if="sort === 'latest'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'posts' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('posts')">
        {{ t('companies.sortPosts') }}
        <span v-if="sort === 'posts'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'active' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('active')">
        {{ t('companies.sortActivity') }}
        <span v-if="sort === 'active'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
    </nav>
  </section>

  <BrandLoading v-if="pending" />
  <div v-else-if="error" class="px-4 py-8 text-sm text-[var(--gj-danger)]">
    {{ t('companies.failed') }}
  </div>
  <div v-else-if="companies.length === 0" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
    {{ t('companies.empty') }}
  </div>
  <ul v-else class="px-4 py-3">
    <li v-for="company in companies" :key="company.id">
      <NuxtLink :to="`/bc/${company.slug}`" class="flex items-center gap-3 border-b border-[var(--gj-divider)] px-0 py-3 transition-colors hover:bg-[var(--gj-hover)]">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--gj-chip)] text-[var(--gj-text)]">
          <img v-if="company.logoUrl" :src="company.logoUrl" :alt="company.name" class="h-full w-full rounded-full object-cover">
          <span v-else class="text-[15px] font-semibold">{{ company.name.slice(0, 1) }}</span>
        </div>
        <div class="min-w-0 flex-1">
          <h2 class="truncate text-[14px] font-semibold text-[var(--gj-text)]">
            {{ company.name }}
          </h2>
          <p class="truncate text-[12px] text-[var(--gj-muted)]">
            {{ company.industryNames.join(' · ') || t('companies.noIndustry') }} · {{ company.regionNames.join(' / ') || t('companies.noRegion') }} · {{ t('common.postCount', { count: company.postCount }) }}
          </p>
        </div>
      </NuxtLink>
    </li>
  </ul>
</template>
