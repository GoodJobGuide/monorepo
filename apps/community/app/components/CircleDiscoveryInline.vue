<script setup lang="ts">
import type { DiscoveryCircleListItem } from '../utils/community'
import { onMounted, ref } from 'vue'
import { fetchDiscoveryCircles, joinCommunityCircle } from '../utils/community-api'

const runtimeConfig = useRuntimeConfig()
const auth = useCommunityAuth()
const { t } = useCommunityI18n()

const circles = ref<DiscoveryCircleListItem[]>([])
const loading = ref(true)
const joinedSlugs = ref(new Set<string>())
const joiningSlug = ref<string | null>(null)

onMounted(async () => {
  try {
    circles.value = await fetchDiscoveryCircles(runtimeConfig.public.gatewayApiBase, { limit: 10, sort: 'hot' })
  }
  catch {
    // silently ignore – section simply won't render
  }
  finally {
    loading.value = false
  }
})

async function handleJoin(circle: DiscoveryCircleListItem) {
  if (!auth.requireLogin() || joiningSlug.value)
    return
  joiningSlug.value = circle.slug
  try {
    await joinCommunityCircle(runtimeConfig.public.gatewayApiBase, circle.slug)
    joinedSlugs.value.add(circle.slug)
  }
  catch {
    // ignore
  }
  finally {
    joiningSlug.value = null
  }
}
</script>

<template>
  <section
    v-if="!loading && circles.length > 0"
    class="lg:hidden py-3"
  >
    <!-- Header -->
    <div class="mb-2.5 flex items-center justify-between px-1">
      <h3 class="text-[15px] font-semibold text-[var(--gj-text)]">
        {{ t('circleDiscovery.title') }}
      </h3>
      <NuxtLink
        to="/circles"
        class="flex items-center gap-0.5 text-[12px] text-[var(--gj-muted)] transition-colors hover:text-[var(--gj-primary)]"
      >
        {{ t('circleDiscovery.viewAll') }}
        <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd" />
        </svg>
      </NuxtLink>
    </div>

    <!-- Horizontal scroll container -->
    <div class="gj-scrollbar -mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1">
      <NuxtLink
        v-for="circle in circles"
        :key="circle.id"
        :to="`/c/${circle.slug}`"
        class="flex min-w-[160px] shrink-0 flex-col gap-2.5 rounded-[var(--gj-radius-md)] bg-[var(--gj-elevated)] p-3 transition-shadow hover:shadow-[var(--gj-shadow-sm)]"
      >
        <!-- Circle avatar + name -->
        <div class="flex items-center gap-2">
          <div
            class="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--gj-primary)] text-white"
          >
            <img v-if="circle.icon && circle.icon.startsWith('http')" :src="circle.icon" :alt="circle.name" class="h-full w-full object-cover">
            <span v-else-if="circle.icon && circle.icon.charCodeAt(0) > 127" class="text-base leading-none">{{ circle.icon }}</span>
            <span v-else class="text-xs font-bold">{{ circle.name.slice(0, 1) }}</span>
          </div>
          <div class="min-w-0 flex-1">
            <div class="truncate text-[13px] font-medium text-[var(--gj-text)]">
              {{ circle.name }}
            </div>
            <div class="text-[11px] text-[var(--gj-muted)]">
              {{ t('circles.postAndActivity', { posts: circle.postCount, activity: circle.weeklyActivity }) }}
            </div>
          </div>
        </div>

        <!-- Join button -->
        <button
          type="button"
          class="w-full rounded-[6px] py-1 text-[12px] font-medium transition-colors"
          :class="joinedSlugs.has(circle.slug)
            ? 'bg-[var(--gj-elevated)] text-[var(--gj-muted)] cursor-default'
            : 'bg-[var(--gj-primary-lighter)] text-[var(--gj-primary)] hover:bg-[var(--gj-primary)] hover:text-[var(--gj-primary-text)]'"
          :disabled="joinedSlugs.has(circle.slug) || joiningSlug === circle.slug"
          @click.prevent="handleJoin(circle)"
        >
          {{ joiningSlug === circle.slug ? '...' : joinedSlugs.has(circle.slug) ? t('common.joined') : t('common.join') }}
        </button>
      </NuxtLink>
    </div>
  </section>
</template>
