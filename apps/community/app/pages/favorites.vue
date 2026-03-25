<script setup lang="ts">
import type { FavoriteItem } from '../utils/community-api'
import { useGjSeo } from '@goodjob/ui/composables/seo'
import { nextTick } from 'vue'
import { fetchMyFavorites } from '../utils/community-api'

definePageMeta({
  layout: 'default',
  middleware: 'auth',
})

const runtimeConfig = useRuntimeConfig()
const { t } = useCommunityI18n()

useGjSeo({
  title: '收藏 · GoodJob.Guide',
  description: 'GoodJob.Guide 职场社区收藏',
  canonicalUrl: 'https://community.goodjob.guide/favorites',
  siteName: 'GoodJob.Guide · 职场社区',
  robots: 'noindex,nofollow',
})

const page = ref(1)
const items = ref<FavoriteItem[]>([])
const total = ref(0)
const loading = ref(false)
const errorMessage = ref('')

// 数据缓存：返回时恢复列表和滚动位置
const favoritesCache = useState<{ items: FavoriteItem[], total: number, page: number, scrollTop: number } | null>('favorites-list-cache', () => null)

function getMainScrollContainer() {
  if (!import.meta.client)
    return null
  return document.querySelector<HTMLElement>('[data-main-scroll-container="1"]')
}

function saveListState() {
  if (items.value.length === 0)
    return
  favoritesCache.value = {
    items: items.value,
    total: total.value,
    page: page.value,
    scrollTop: getMainScrollContainer()?.scrollTop ?? 0,
  }
}

async function restoreListState(): Promise<boolean> {
  const cached = favoritesCache.value
  if (!cached)
    return false

  items.value = cached.items
  total.value = cached.total
  page.value = cached.page

  await nextTick()
  const container = getMainScrollContainer()
  if (container) {
    container.scrollTop = cached.scrollTop
  }
  return true
}

async function loadFavorites() {
  loading.value = true
  errorMessage.value = ''
  try {
    const data = await fetchMyFavorites(runtimeConfig.public.gatewayApiBase, page.value, 20)
    if (page.value === 1) {
      items.value = data.items
    }
    else {
      items.value = [...items.value, ...data.items]
    }
    total.value = data.total
  }
  catch (error) {
    errorMessage.value = error instanceof Error ? error.message : t('common.loadFailed')
  }
  finally {
    loading.value = false
  }
}

const hasMore = computed(() => items.value.length < total.value)

function nextPage() {
  page.value++
  void loadFavorites()
}

function formatTime(dateStr: string) {
  const date = new Date(dateStr)
  const opts: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }
  if (date.getFullYear() !== new Date().getFullYear()) {
    opts.year = 'numeric'
  }
  return new Intl.DateTimeFormat('zh-CN', opts).format(date)
}

onMounted(async () => {
  const restored = await restoreListState()
  if (!restored) {
    void loadFavorites()
  }
})

onBeforeRouteLeave(() => {
  saveListState()
})
</script>

<template>
  <div class="mx-auto max-w-3xl px-4 py-8">
    <h1 class="mb-4 text-2xl font-bold text-[var(--gj-text)]">
      {{ t('favorites.title') }}
    </h1>

    <BrandLoading v-if="loading && items.length === 0" />

    <div v-else-if="errorMessage" class="flex flex-col items-center justify-center px-4 py-16 text-center">
      <i class="fa-solid fa-circle-exclamation mb-4 text-4xl text-[var(--gj-danger)]" />
      <p class="mt-1 text-sm text-[var(--gj-muted)]">
        {{ errorMessage }}
      </p>
      <button
        type="button"
        class="mt-4 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
        @click="loadFavorites"
      >
        {{ t('common.retry') }}
      </button>
    </div>

    <div v-else-if="items.length === 0" class="py-12 text-center text-sm text-[var(--gj-muted)]">
      {{ t('favorites.empty') }}
    </div>

    <div v-else>
      <NuxtLink
        v-for="item in items"
        :key="item.postId"
        :to="`/p/${item.postId}`"
        class="gj-main-card block px-4 py-3 transition-colors hover:bg-[var(--gj-hover)]"
      >
        <h3 class="text-sm font-semibold text-[var(--gj-text)]">
          {{ item.postTitle }}
        </h3>
        <p v-if="item.postExcerpt" class="mt-1 line-clamp-2 text-xs text-[var(--gj-muted)]">
          {{ item.postExcerpt }}
        </p>
        <div class="mt-2 flex items-center gap-3 text-xs text-[var(--gj-muted)]">
          <span><i class="fa-regular fa-heart mr-1" />{{ item.postReactionCount }}</span>
          <span><i class="fa-regular fa-comment mr-1" />{{ item.postCommentCount }}</span>
          <span>{{ t('favorites.savedAt', { time: formatTime(item.createdAt) }) }}</span>
        </div>
      </NuxtLink>

      <div v-if="hasMore" class="pt-4 text-center">
        <BrandLoading v-if="loading" />
        <button
          v-else
          class="text-sm text-[var(--gj-primary)] hover:underline"
          @click="nextPage"
        >
          {{ t('common.loadMore') }}
        </button>
      </div>
    </div>
  </div>
</template>
