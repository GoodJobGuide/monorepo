<script setup lang="ts">
import { useGjSeo } from '@goodjob/ui/composables/seo'

import { computed } from 'vue'
import { fetchDiscoveryBoards } from '../utils/community-api'

useGjSeo({
  title: '版块列表 · GoodJob.Guide',
  description: '浏览 GoodJob.Guide 社区所有讨论版块。',
  canonicalUrl: 'https://community.goodjob.guide/boards',
  siteName: 'GoodJob.Guide · 职场社区',
  jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', 'name': '版块列表', 'url': 'https://community.goodjob.guide/boards' },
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

const { data, pending, error, refresh } = await useAsyncData(
  () => `discovery-boards-${sort.value}-${search.value}`,
  () => fetchDiscoveryBoards(runtimeConfig.public.gatewayApiBase, {
    limit: 120,
    search: search.value || undefined,
    sort: sort.value,
  }),
  {
    watch: [sort, search],
  },
)

const boards = computed(() => data.value ?? [])

async function setSort(nextSort: 'active' | 'hot' | 'latest' | 'posts') {
  await navigateTo({
    path: '/boards',
    query: {
      search: search.value || undefined,
      sort: nextSort === 'hot' ? undefined : nextSort,
    },
  })
}

async function retryLoad() {
  await refresh()
}
</script>

<template>
  <section class="px-4 pt-4">
    <h1 class="text-[16px] font-bold text-[var(--gj-text)]">
      {{ t('boards.title') }}
    </h1>

    <nav class="mt-2 flex items-center overflow-x-auto border-b border-[var(--gj-divider)] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <button type="button" class="relative shrink-0 whitespace-nowrap px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'hot' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('hot')">
        {{ t('boards.sortHot') }}
        <span v-if="sort === 'hot'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative shrink-0 whitespace-nowrap px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'latest' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('latest')">
        {{ t('boards.sortActive') }}
        <span v-if="sort === 'latest'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative shrink-0 whitespace-nowrap px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'posts' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('posts')">
        {{ t('boards.sortPosts') }}
        <span v-if="sort === 'posts'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
      <button type="button" class="relative shrink-0 whitespace-nowrap px-4 pb-2.5 pt-1 text-sm transition-colors" :class="sort === 'active' ? 'font-semibold text-[var(--gj-primary)]' : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'" @click="setSort('active')">
        {{ t('boards.sortActivity') }}
        <span v-if="sort === 'active'" class="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-[var(--gj-primary)]" />
      </button>
    </nav>
  </section>

  <BrandLoading v-if="pending" />
  <div v-else-if="error" class="px-4 py-8 text-sm text-[var(--gj-danger)]">
    {{ t('boards.failed') }}
    <button type="button" class="ml-2 rounded-[var(--gj-radius-sm)] border border-[var(--gj-border)] px-3 py-1 text-xs" @click="retryLoad">
      {{ t('common.retry') }}
    </button>
  </div>
  <div v-else-if="boards.length === 0" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
    {{ t('boards.empty') }}
  </div>
  <ul v-else class="grid gap-3 px-4 py-4 sm:grid-cols-2">
    <li v-for="board in boards" :key="board.id">
      <NuxtLink :to="`/s/${board.slug}`" class="block rounded-[var(--gj-radius-md)] bg-[var(--gj-panel)] p-4 shadow-[var(--gj-shadow-sm)] transition-shadow hover:shadow-[var(--gj-shadow-md)]">
        <h2 class="mb-1 text-[15px] font-bold text-[var(--gj-text)]">
          {{ board.name }}
        </h2>
        <p class="mb-2 text-[12px] text-[var(--gj-muted)]">
          {{ t('common.postCount', { count: board.postCount }) }}
          <template v-if="board.speakingMode === 'anonymous'">
            · {{ t('common.anonymous') }}
          </template>
        </p>
        <p class="line-clamp-2 text-[13px] leading-snug text-[var(--gj-muted)]">
          {{ board.description || t('boards.noDescription') }}
        </p>
      </NuxtLink>
    </li>
  </ul>
</template>
