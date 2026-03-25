<script setup lang="ts">
import type { FollowItem } from '../utils/community-api'
import { useGjSeo } from '@goodjob/ui/composables/seo'
import { nextTick } from 'vue'
import { fetchMyFollows } from '../utils/community-api'

definePageMeta({
  layout: 'default',
  middleware: 'auth',
})

const runtimeConfig = useRuntimeConfig()
const { t } = useCommunityI18n()

useGjSeo({
  title: '关注 · GoodJob.Guide',
  description: 'GoodJob.Guide 职场社区关注',
  canonicalUrl: 'https://community.goodjob.guide/following',
  siteName: 'GoodJob.Guide · 职场社区',
  robots: 'noindex,nofollow',
})

const FOLLOW_TYPES = computed(() => [
  { label: t('following.typeUser'), value: 'user' },
  { label: t('following.typeBoard'), value: 'board' },
  { label: t('following.typeCircle'), value: 'circle' },
  { label: t('following.typeCompany'), value: 'company' },
  { label: t('following.typeRegion'), value: 'region' },
  { label: t('following.typeIndustry'), value: 'industry' },
])

const activeType = ref('user')
const page = ref(1)
const items = ref<FollowItem[]>([])
const total = ref(0)
const loading = ref(false)
const errorMessage = ref('')
const initialized = ref(false)

// 数据缓存：返回时恢复列表和滚动位置
const followingCache = useState<{ items: FollowItem[], total: number, page: number, activeType: string, scrollTop: number } | null>('following-list-cache', () => null)

function getMainScrollContainer() {
  if (!import.meta.client)
    return null
  return document.querySelector<HTMLElement>('[data-main-scroll-container="1"]')
}

function saveListState() {
  if (items.value.length === 0)
    return
  followingCache.value = {
    items: items.value,
    total: total.value,
    page: page.value,
    activeType: activeType.value,
    scrollTop: getMainScrollContainer()?.scrollTop ?? 0,
  }
}

async function restoreListState(): Promise<boolean> {
  const cached = followingCache.value
  if (!cached)
    return false

  items.value = cached.items
  total.value = cached.total
  page.value = cached.page
  activeType.value = cached.activeType

  await nextTick()
  const container = getMainScrollContainer()
  if (container) {
    container.scrollTop = cached.scrollTop
  }
  return true
}

async function loadFollows() {
  loading.value = true
  errorMessage.value = ''
  try {
    const data = await fetchMyFollows(runtimeConfig.public.gatewayApiBase, activeType.value, page.value, 20)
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

watch(activeType, () => {
  if (!initialized.value)
    return
  page.value = 1
  void loadFollows()
})

const hasMore = computed(() => items.value.length < total.value)

function nextPage() {
  page.value++
  void loadFollows()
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

function getTargetLink(item: FollowItem): string {
  switch (item.targetType) {
    case 'user': return `/u/${item.targetId}`
    case 'board': return `/s/${item.targetId}`
    case 'circle': return `/c/${item.targetId}`
    case 'company': return `/bc/${item.targetId}`
    case 'region': return `/r/${item.targetId}`
    case 'industry': return `/b/${item.targetId}`
    default: return '#'
  }
}

onMounted(async () => {
  const restored = await restoreListState()
  initialized.value = true
  if (!restored) {
    void loadFollows()
  }
})

onBeforeRouteLeave(() => {
  saveListState()
})
</script>

<template>
  <div class="mx-auto max-w-3xl px-4 py-8">
    <h1 class="mb-4 text-2xl font-bold text-[var(--gj-text)]">
      {{ t('following.title') }}
    </h1>

    <GjTabs v-model="activeType" :tabs="FOLLOW_TYPES" class="mb-4" />

    <BrandLoading v-if="loading && items.length === 0" />

    <div v-else-if="errorMessage" class="flex flex-col items-center justify-center px-4 py-16 text-center">
      <i class="fa-solid fa-circle-exclamation mb-4 text-4xl text-[var(--gj-danger)]" />
      <p class="mt-1 text-sm text-[var(--gj-muted)]">
        {{ errorMessage }}
      </p>
      <button
        type="button"
        class="mt-4 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
        @click="loadFollows"
      >
        {{ t('common.retry') }}
      </button>
    </div>

    <div v-else-if="items.length === 0" class="py-12 text-center text-sm text-[var(--gj-muted)]">
      {{ t('following.empty') }}
    </div>

    <div v-else>
      <NuxtLink
        v-for="item in items"
        :key="item.id"
        :to="getTargetLink(item)"
        class="gj-main-card flex items-center justify-between px-4 py-3 transition-colors hover:bg-[var(--gj-hover)]"
      >
        <div>
          <p class="text-sm font-medium text-[var(--gj-text)]">
            {{ item.targetId }}
          </p>
          <p class="mt-0.5 text-xs text-[var(--gj-muted)]">
            {{ t('following.followedAt', { time: formatTime(item.createdAt) }) }}
          </p>
        </div>
        <span class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-2.5 py-1 text-xs text-[var(--gj-muted)]">
          {{ FOLLOW_TYPES.find((ft: { label: string, value: string }) => ft.value === item.targetType)?.label }}
        </span>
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
