<script setup lang="ts">
import type { DiscoveryCircleListItem } from '../utils/community'
import { useGjSeo } from '@goodjob/ui/composables/seo'

import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { fetchDiscoveryCircles, fetchMyCircles } from '../utils/community-api'

useGjSeo({
  title: '圈子列表 · GoodJob.Guide',
  description: '浏览 GoodJob.Guide 社区所有圈子。',
  canonicalUrl: 'https://community.goodjob.guide/circles',
  siteName: 'GoodJob.Guide · 职场社区',
  jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', 'name': '圈子列表', 'url': 'https://community.goodjob.guide/circles' },
})

definePageMeta({
  layout: 'default',
})

useScrollRestore()

interface CircleSection {
  circles: DiscoveryCircleListItem[]
  id: string
  title: string
}

const auth = useCommunityAuth()
const preferenceState = useCommunityPreferences()
const runtimeConfig = useRuntimeConfig()
const { t } = useCommunityI18n()
const circlesDiscoverySidebar = useRightSidebarCirclesDiscovery()

const { channels: chatChannels } = useChatUnread()

function getCircleUnread(circleSlug: string): number {
  const ch = chatChannels.value.find(c => c.circleSlug === circleSlug)
  return ch?.unreadCount ?? 0
}
circlesDiscoverySidebar.activate([])

const listAsync = await useAsyncData('discovery-circles-grouped', () => fetchDiscoveryCircles(runtimeConfig.public.gatewayApiBase, {
  limit: 180,
  sort: 'hot',
}))

const circles = computed(() => listAsync.data.value ?? [])
const pending = computed(() => listAsync.pending.value)
const error = computed(() => listAsync.error.value)
const preferences = computed(() => preferenceState.preferences.value)

function circleScore(circle: DiscoveryCircleListItem) {
  return circle.weeklyActivity * 4 + circle.postCount * 2
}

function sortCircles(items: DiscoveryCircleListItem[]) {
  return items.toSorted((left, right) => {
    const scoreDiff = circleScore(right) - circleScore(left)
    if (scoreDiff !== 0) {
      return scoreDiff
    }
    return right.postCount - left.postCount
  })
}

const followedCircles = computed(() => {
  if (!auth.isLoggedIn.value) {
    return []
  }

  const regionSlugs = preferences.value?.regionSlugs ?? []
  const industrySlugs = preferences.value?.industrySlugs ?? []
  if (regionSlugs.length === 0 && industrySlugs.length === 0) {
    return []
  }

  const regionSet = new Set(regionSlugs)
  const industrySet = new Set(industrySlugs)

  return sortCircles(circles.value.filter((circle) => {
    const text = [circle.name, circle.summary ?? '', circle.regionNames.join(' ')].join(' ').toLowerCase()
    return [...regionSet].some(s => text.includes(s))
      || [...industrySet].some(s => text.includes(s))
  })).slice(0, 12)
})

const popularCircles = computed(() => {
  const followedIds = new Set(followedCircles.value.map(c => c.id))
  return sortCircles(circles.value.filter(c => !followedIds.has(c.id))).slice(0, 12)
})

const themedSections = computed<CircleSection[]>(() => {
  const grouped = new Map<string, { circles: DiscoveryCircleListItem[], name: string }>()

  for (const circle of circles.value) {
    const key = circle.theme.slug
    let group = grouped.get(key)
    if (!group) {
      group = { circles: [], name: circle.theme.name }
      grouped.set(key, group)
    }
    group.circles.push(circle)
  }

  return Array.from(grouped.entries(), ([slug, group]) => ({
    circles: sortCircles(group.circles).slice(0, 12),
    id: slug,
    title: group.name,
  }))
    .filter(section => section.circles.length > 0)
})

const circleSections = computed<CircleSection[]>(() => {
  const sections: CircleSection[] = []

  if (auth.isLoggedIn.value && followedCircles.value.length > 0) {
    sections.push({
      circles: followedCircles.value,
      id: 'following',
      title: t('circles.sectionInterested'),
    })
  }

  if (popularCircles.value.length > 0) {
    sections.push({
      circles: popularCircles.value,
      id: 'popular',
      title: t('circles.sectionHot'),
    })
  }

  return [
    ...sections,
    ...themedSections.value,
  ]
})

async function loadMyCircles() {
  if (!auth.isLoggedIn.value) {
    circlesDiscoverySidebar.activate([])
    return
  }
  try {
    const myCircles = await fetchMyCircles(runtimeConfig.public.gatewayApiBase)
    circlesDiscoverySidebar.activate(myCircles)
  }
  catch {
    circlesDiscoverySidebar.activate([])
  }
}

watch(() => auth.isLoggedIn.value, (loggedIn) => {
  if (loggedIn) {
    void preferenceState.ensureLoaded()
    void loadMyCircles()
  }
  else {
    circlesDiscoverySidebar.activate([])
  }
}, {
  immediate: true,
})

onMounted(() => {
  void auth.ensureLoaded()
})

onBeforeUnmount(() => {
  circlesDiscoverySidebar.clear()
})
</script>

<template>
  <div class="flex items-center justify-between px-4 pt-4 pb-3">
    <h1 class="text-[16px] font-bold text-[var(--gj-text)]">
      {{ t('circles.title') }}
    </h1>
    <button
      v-if="auth.isLoggedIn.value"
      class="flex items-center gap-1.5 rounded-[var(--gj-radius-sm)] bg-[var(--gj-primary)] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
      @click="circlesDiscoverySidebar.openCreateDialog()"
    >
      <span class="text-base leading-none">+</span>
      {{ t('circles.create') }}
    </button>
  </div>

  <BrandLoading v-if="pending" />
  <div v-else-if="error" class="px-4 py-8 text-sm text-[var(--gj-danger)]">
    {{ t('circles.failed') }}
  </div>
  <div v-else-if="circleSections.length === 0" class="px-4 py-8 text-sm text-[var(--gj-muted)]">
    {{ t('circles.empty') }}
  </div>
  <div v-else class="space-y-10 px-4 pb-8">
    <section v-for="section in circleSections" :key="section.id">
      <h2 class="mb-4 text-base font-bold text-[var(--gj-text)]">
        {{ section.title }}
      </h2>

      <ul class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <li v-for="circle in section.circles" :key="`${section.id}-${circle.id}`">
          <NuxtLink
            :to="`/c/${circle.slug}`"
            class="block rounded-[var(--gj-radius-md)] bg-[var(--gj-panel)] p-4 shadow-[var(--gj-shadow-sm)] transition-shadow hover:shadow-[var(--gj-shadow-md)]"
          >
            <div class="mb-3 flex items-center gap-3">
              <div class="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--gj-primary)] text-white">
                <img v-if="circle.icon && circle.icon.startsWith('http')" :src="circle.icon" :alt="circle.name" class="h-full w-full object-cover">
                <span v-else-if="circle.icon && circle.icon.charCodeAt(0) > 127" class="text-base leading-none">{{ circle.icon }}</span>
                <span v-else class="text-sm font-bold">{{ circle.name.slice(0, 1) }}</span>
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2">
                  <h3 class="truncate text-sm font-bold text-[var(--gj-text)]">
                    {{ circle.name }}
                  </h3>
                  <ClientOnly>
                    <span
                      v-if="auth.isLoggedIn.value && getCircleUnread(circle.slug) > 0"
                      class="inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--gj-danger)] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white"
                    >
                      {{ getCircleUnread(circle.slug) > 99 ? '99+' : getCircleUnread(circle.slug) }}
                    </span>
                  </ClientOnly>
                </div>
                <p class="text-xs text-[var(--gj-muted)]">
                  {{ t('circles.postAndActivity', { posts: circle.postCount, activity: circle.weeklyActivity }) }}
                </p>
              </div>
            </div>

            <p class="line-clamp-2 text-xs leading-relaxed text-[var(--gj-muted)]">
              {{ circle.summary || t('circles.noDescription') }}
            </p>
          </NuxtLink>
        </li>
      </ul>
    </section>
  </div>
</template>
