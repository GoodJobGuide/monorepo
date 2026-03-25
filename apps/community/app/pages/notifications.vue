<script setup lang="ts">
import type { CommunityNotification } from '../utils/community-api'
import { useGjSeo } from '@goodjob/ui/composables/seo'
import { nextTick } from 'vue'
import { fetchMyNotifications, markAllNotificationsRead, markNotificationRead } from '../utils/community-api'

definePageMeta({
  layout: 'default',
  middleware: 'auth',
})

const runtimeConfig = useRuntimeConfig()
const { t } = useCommunityI18n()

useGjSeo({
  title: '通知 · GoodJob.Guide',
  description: 'GoodJob.Guide 职场社区通知',
  canonicalUrl: 'https://community.goodjob.guide/notifications',
  siteName: 'GoodJob.Guide · 职场社区',
  robots: 'noindex,nofollow',
})

const page = ref(1)
const notifications = ref<CommunityNotification[]>([])
const total = ref(0)
const unreadCount = useState('community-notification-unread', () => 0)
const loading = ref(false)
const errorMessage = ref('')
const initialized = ref(false)
const typeFilter = ref('')
const readFilter = ref<'' | 'unread' | 'read'>('')

// 数据缓存：返回时恢复列表和滚动位置
const notificationCache = useState<{ items: CommunityNotification[], total: number, unread: number, page: number, typeFilter: string, scrollTop: number } | null>('notification-list-cache', () => null)

function getMainScrollContainer() {
  if (!import.meta.client)
    return null
  return document.querySelector<HTMLElement>('[data-main-scroll-container="1"]')
}

function saveListState() {
  if (notifications.value.length === 0)
    return
  notificationCache.value = {
    items: notifications.value,
    total: total.value,
    unread: unreadCount.value,
    page: page.value,
    typeFilter: typeFilter.value,
    scrollTop: getMainScrollContainer()?.scrollTop ?? 0,
  }
}

async function restoreListState(): Promise<boolean> {
  const cached = notificationCache.value
  if (!cached)
    return false

  notifications.value = cached.items
  total.value = cached.total
  unreadCount.value = cached.unread
  page.value = cached.page
  typeFilter.value = cached.typeFilter

  await nextTick()
  const container = getMainScrollContainer()
  if (container) {
    container.scrollTop = cached.scrollTop
  }
  return true
}

const NOTIFICATION_TYPES = computed(() => [
  { label: t('notifications.filterAll'), value: '' },
  { label: t('notifications.filterReply'), value: 'reply' },
  { label: t('notifications.filterMention'), value: 'mention' },
  { label: t('notifications.filterLike'), value: 'like' },
  { label: t('notifications.filterFavorite'), value: 'favorite' },
  { label: t('notifications.filterSystem'), value: 'system' },
  { label: t('notifications.filterReview'), value: 'review_result' },
])

const filteredNotifications = computed(() => {
  if (!readFilter.value)
    return notifications.value
  return notifications.value.filter(n =>
    readFilter.value === 'unread' ? !n.isRead : n.isRead,
  )
})

async function loadNotifications() {
  loading.value = true
  errorMessage.value = ''
  try {
    const data = await fetchMyNotifications(runtimeConfig.public.gatewayApiBase, page.value, 20, typeFilter.value || undefined)
    notifications.value = data.items
    total.value = data.total
    unreadCount.value = data.unreadCount
  }
  catch (error) {
    errorMessage.value = error instanceof Error ? error.message : t('common.loadFailed')
  }
  finally {
    loading.value = false
  }
}

watch(typeFilter, () => {
  if (!initialized.value)
    return
  page.value = 1
  readFilter.value = ''
  void loadNotifications()
})

function getNotificationIcon(type: string) {
  switch (type) {
    case 'reply': return 'fa-solid fa-comment'
    case 'mention': return 'fa-solid fa-at'
    case 'like': return 'fa-solid fa-arrow-up'
    case 'favorite': return 'fa-solid fa-star'
    case 'system': return 'fa-solid fa-bell'
    case 'review_result': return 'fa-solid fa-clipboard-check'
    case 'board_application_result': return 'fa-solid fa-flag'
    case 'feedback_result': return 'fa-solid fa-message'
    default: return 'fa-solid fa-bell'
  }
}

function getNotificationIconColor(type: string) {
  switch (type) {
    case 'reply': return 'text-[var(--gj-info)]'
    case 'mention': return 'text-[var(--gj-warning)]'
    case 'like': return 'text-[var(--gj-primary)]'
    case 'favorite': return 'text-[var(--gj-warning)]'
    case 'system': return 'text-[var(--gj-primary)]'
    case 'review_result': return 'text-[var(--gj-info)]'
    default: return 'text-[var(--gj-muted)]'
  }
}

function isClickable(notification: CommunityNotification): boolean {
  const meta = notification.metadata as Record<string, string> | null
  return Boolean(meta?.link) || Boolean(notification.relatedPostId)
}

async function handleNotificationClick(notification: CommunityNotification) {
  if (!notification.isRead) {
    try {
      await markNotificationRead(runtimeConfig.public.gatewayApiBase, notification.id)
      notification.isRead = true
      unreadCount.value = Math.max(0, unreadCount.value - 1)
    }
    catch {
      // silently fail
    }
  }

  const meta = notification.metadata as Record<string, string> | null
  if (meta?.link) {
    if (import.meta.client) {
      window.location.href = meta.link
    }
    return
  }
  if (notification.relatedPostId) {
    await navigateTo(`/p/${notification.relatedPostId}`)
  }
}

async function handleMarkRead(notification: CommunityNotification) {
  if (notification.isRead)
    return
  try {
    await markNotificationRead(runtimeConfig.public.gatewayApiBase, notification.id)
    notification.isRead = true
    unreadCount.value = Math.max(0, unreadCount.value - 1)
  }
  catch {
    // silently fail
  }
}

async function handleMarkAllRead() {
  try {
    await markAllNotificationsRead(runtimeConfig.public.gatewayApiBase)
    for (const n of notifications.value) {
      n.isRead = true
    }
    unreadCount.value = 0
  }
  catch {
    // silently fail
  }
}

function relativeTime(dateStr: string) {
  const now = Date.now()
  const diff = now - new Date(dateStr).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1)
    return t('time.justNow')
  if (minutes < 60)
    return t('time.minutesAgo', { n: minutes })
  const hours = Math.floor(minutes / 60)
  if (hours < 24)
    return t('time.hoursAgo', { n: hours })
  const days = Math.floor(hours / 24)
  if (days < 30)
    return t('time.daysAgo', { n: days })
  const months = Math.floor(days / 30)
  if (months < 12)
    return t('time.monthsAgo', { n: months })
  return t('time.yearsAgo', { n: Math.floor(months / 12) })
}

function cycleReadFilter() {
  const order: Array<'' | 'unread' | 'read'> = ['', 'unread', 'read']
  const idx = order.indexOf(readFilter.value)
  readFilter.value = order[(idx + 1) % order.length]!
}

const readFilterLabel = computed(() => {
  switch (readFilter.value) {
    case 'unread': return t('notifications.filterUnread')
    case 'read': return t('notifications.filterRead')
    default: return t('notifications.filterAll')
  }
})

const settingsUrl = computed(() => {
  const base = runtimeConfig.public.authCenterBase as string
  return `${base}/settings`
})

const hasMore = computed(() => notifications.value.length < total.value)

function nextPage() {
  page.value++
  void loadNotifications()
}

onMounted(async () => {
  const restored = await restoreListState()
  initialized.value = true
  if (!restored) {
    void loadNotifications()
  }
})

onBeforeRouteLeave(() => {
  saveListState()
})
</script>

<template>
  <div class="mx-auto max-w-[720px] px-5 py-4">
    <!-- Header -->
    <div class="mb-4 flex items-center justify-between">
      <h1 class="text-base font-bold text-[var(--gj-text)]">
        {{ t('notifications.title') }}
      </h1>
      <div class="flex flex-wrap items-center gap-1 text-[var(--gj-muted)]">
        <button
          v-if="unreadCount > 0"
          class="mr-1 text-sm text-[var(--gj-primary)] hover:underline"
          @click="handleMarkAllRead"
        >
          {{ t('notifications.markAllRead') }}
        </button>
        <span v-if="unreadCount > 0" class="text-[var(--gj-border)]">|</span>
        <button
          class="flex h-8 w-8 items-center justify-center rounded-[var(--gj-radius-sm)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
          :class="readFilter ? 'text-[var(--gj-primary)]' : ''"
          :title="t('notifications.currentFilter', { filter: readFilterLabel })"
          @click="cycleReadFilter"
        >
          <i class="fa-solid fa-filter text-sm" />
        </button>
        <a
          :href="settingsUrl"
          class="flex h-8 w-8 items-center justify-center rounded-[var(--gj-radius-sm)] transition-colors hover:bg-[var(--gj-hover)] hover:text-[var(--gj-text)]"
          :title="t('notifications.settings')"
        >
          <i class="fa-solid fa-gear text-sm" />
        </a>
      </div>
    </div>

    <!-- Read filter indicator -->
    <div v-if="readFilter" class="mb-3 flex items-center gap-2 text-xs text-[var(--gj-muted)]">
      <span>{{ t('notifications.currentFilter', { filter: '' }) }}<strong class="text-[var(--gj-text)]">{{ readFilterLabel }}</strong></span>
      <button class="text-[var(--gj-primary)] hover:underline" @click="readFilter = ''">
        {{ t('notifications.clearFilter') }}
      </button>
    </div>

    <!-- Tabs -->
    <GjTabs v-model="typeFilter" :tabs="NOTIFICATION_TYPES" />

    <!-- Loading -->
    <BrandLoading v-if="loading && notifications.length === 0" class="mt-8" />

    <!-- Error -->
    <div v-else-if="errorMessage" class="flex flex-col items-center justify-center px-4 py-16 text-center">
      <i class="fa-solid fa-circle-exclamation mb-4 text-4xl text-[var(--gj-danger)]" />
      <p class="mt-1 text-sm text-[var(--gj-muted)]">
        {{ errorMessage }}
      </p>
      <button
        type="button"
        class="mt-4 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
        @click="loadNotifications"
      >
        {{ t('common.retry') }}
      </button>
    </div>

    <!-- Empty -->
    <div v-else-if="filteredNotifications.length === 0" class="py-12 text-center text-sm text-[var(--gj-muted)]">
      {{ readFilter ? t('notifications.noMatch') : t('notifications.noNotifications') }}
    </div>

    <!-- List -->
    <div v-else>
      <div
        v-for="n in filteredNotifications"
        :key="n.id"
        class="gj-main-card group flex items-start gap-3 px-4 py-[14px] transition-colors hover:bg-[var(--gj-hover)]"
        :class="[
          isClickable(n) ? 'cursor-pointer' : '',
          !n.isRead ? 'bg-[var(--gj-primary-lighter)]' : '',
        ]"
        @click="isClickable(n) ? handleNotificationClick(n) : handleMarkRead(n)"
      >
        <!-- Type icon -->
        <div
          class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)]"
          :class="getNotificationIconColor(n.type)"
        >
          <i :class="getNotificationIcon(n.type)" class="text-xs" />
        </div>

        <!-- Content -->
        <div class="min-w-0 flex-1">
          <div class="flex items-start gap-2">
            <p class="flex-1 text-[13px] text-[var(--gj-text)]" :class="{ 'font-semibold': !n.isRead }">
              {{ n.title }}
            </p>
            <span v-if="!n.isRead" class="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--gj-primary)]" />
          </div>
          <p v-if="n.body" class="mt-0.5 line-clamp-2 text-sm text-[var(--gj-muted)]">
            {{ n.body }}
          </p>
          <time class="mt-0.5 block text-[11px] text-[var(--gj-muted)]">{{ relativeTime(n.createdAt) }}</time>
        </div>

        <!-- Hover actions -->
        <div class="flex shrink-0 items-center gap-1 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
          <button
            v-if="!n.isRead"
            class="flex h-7 w-7 items-center justify-center rounded-[var(--gj-radius-sm)] text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]"
            :title="t('notifications.markRead')"
            @click.stop="handleMarkRead(n)"
          >
            <i class="fa-solid fa-check text-xs" />
          </button>
          <button
            v-if="isClickable(n)"
            class="flex h-7 w-7 items-center justify-center rounded-[var(--gj-radius-sm)] text-[var(--gj-muted)] transition-colors hover:bg-[var(--gj-chip)] hover:text-[var(--gj-text)]"
            :title="t('notifications.viewDetail')"
            @click.stop="handleNotificationClick(n)"
          >
            <i class="fa-solid fa-arrow-up-right-from-square text-xs" />
          </button>
        </div>
      </div>

      <!-- Load more -->
      <div v-if="hasMore" class="py-4 text-center">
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
