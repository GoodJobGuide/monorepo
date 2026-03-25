<script setup lang="ts">
import { useAiBoardAggregation } from '@/composables/useAiBoardAggregation'

const props = defineProps<{
  boardId: string
}>()

const { t } = useCommunityI18n()

const boardIdRef = computed(() => props.boardId)
const { aggregation, isLoading, isStreaming, streamContent, hasError, period, fetchAggregation, switchPeriod } = useAiBoardAggregation(boardIdRef)

const UI_STORAGE_KEY = 'gj-community-ui'
const isCollapsed = ref(false)

const hasData = computed(() => aggregation.value || isStreaming.value || isLoading.value)

onMounted(() => {
  try {
    const stored = JSON.parse(localStorage.getItem(UI_STORAGE_KEY) || '{}')
    isCollapsed.value = stored.aiAggregationCollapsed === true
  }
  catch { /* ignore */ }
  fetchAggregation()
})

function toggleCollapse() {
  isCollapsed.value = !isCollapsed.value
  try {
    const stored = JSON.parse(localStorage.getItem(UI_STORAGE_KEY) || '{}')
    stored.aiAggregationCollapsed = isCollapsed.value
    localStorage.setItem(UI_STORAGE_KEY, JSON.stringify(stored))
  }
  catch { /* ignore */ }
}

const displayTopics = computed(() => {
  if (!aggregation.value?.hotTopics)
    return []
  return aggregation.value.hotTopics.slice(0, 5)
})

const displayStats = computed(() => {
  if (!aggregation.value?.stats)
    return null
  const entries = Object.entries(aggregation.value.stats)
  return entries.length > 0 ? entries : null
})
</script>

<template>
  <div
    v-if="hasData && !hasError"
    class="border-b border-t border-[var(--gj-divider)] bg-[var(--gj-elevated)] transition-all"
  >
    <!-- Header -->
    <div
      role="button"
      tabindex="0"
      :aria-expanded="!isCollapsed"
      class="flex cursor-pointer select-none items-center justify-between px-4 py-3"
      @click="toggleCollapse"
      @keydown.enter="toggleCollapse"
      @keydown.space.prevent="toggleCollapse"
    >
      <div class="flex items-center gap-2">
        <AiSparkleIcon />
        <span class="text-xs font-semibold text-[var(--gj-text)]">{{ t('ai.aggregation.title') }}</span>
        <span class="text-[10px] text-[var(--gj-muted)]">{{ t('ai.summary.disclaimer') }}</span>
      </div>
      <div class="flex items-center gap-2">
        <!-- Period toggle -->
        <div class="flex gap-1" role="group" :aria-label="t('ai.aggregation.periodToggle')" @click.stop>
          <button
            class="rounded-[var(--gj-radius-sm)] px-2 py-0.5 text-[10px] font-medium transition-colors"
            :class="period === 'daily'
              ? 'bg-[var(--gj-primary)]/10 text-[var(--gj-primary)]'
              : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'"
            @click="switchPeriod('daily')"
          >
            {{ t('ai.aggregation.daily') }}
          </button>
          <button
            class="rounded-[var(--gj-radius-sm)] px-2 py-0.5 text-[10px] font-medium transition-colors"
            :class="period === 'weekly'
              ? 'bg-[var(--gj-primary)]/10 text-[var(--gj-primary)]'
              : 'text-[var(--gj-muted)] hover:text-[var(--gj-text)]'"
            @click="switchPeriod('weekly')"
          >
            {{ t('ai.aggregation.weekly') }}
          </button>
        </div>
        <!-- Collapse chevron -->
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--gj-muted)"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="transition-transform"
          :class="{ 'rotate-180': !isCollapsed }"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
    </div>

    <!-- Content (collapsible) -->
    <div v-show="!isCollapsed" class="px-4 pb-4">
      <!-- Loading state -->
      <div v-if="isLoading && !isStreaming" class="flex items-center gap-2 text-xs text-[var(--gj-muted)]">
        <div class="h-3 w-3 animate-spin rounded-full border-2 border-[var(--gj-primary)] border-t-transparent" />
        {{ t('ai.aggregation.loading') }}
      </div>

      <!-- Streaming state (typewriter) -->
      <div v-else-if="isStreaming" class="text-sm leading-relaxed text-[var(--gj-text)]">
        <div v-if="!streamContent" class="flex items-center gap-2 text-xs text-[var(--gj-muted)]">
          <div class="h-3 w-3 animate-spin rounded-full border-2 border-[var(--gj-primary)] border-t-transparent" />
          {{ t('ai.aggregation.loading') }}
        </div>
        <template v-else>
          {{ streamContent }}<span class="animate-pulse">▌</span>
        </template>
      </div>

      <!-- Loaded content -->
      <template v-else-if="aggregation">
        <!-- Summary -->
        <p v-if="aggregation.summary" class="text-sm leading-relaxed text-[var(--gj-text)]">
          {{ aggregation.summary }}
        </p>

        <!-- Hot topics (desktop: full, mobile: hidden) -->
        <div v-if="displayTopics.length" class="mt-3 hidden sm:block">
          <p class="mb-2 text-xs font-semibold text-[var(--gj-muted)]">
            {{ t('ai.aggregation.hotTopics') }}
          </p>
          <div class="flex flex-wrap gap-2">
            <div
              v-for="(topic, i) in displayTopics"
              :key="i"
              class="rounded-[var(--gj-radius-sm)] bg-[var(--gj-chip)] px-3 py-2"
            >
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-medium text-[var(--gj-text)]">{{ topic.title }}</span>
                <span class="text-[10px] text-[var(--gj-muted)]">{{ t('ai.aggregation.topicPosts', { count: topic.count }) }}</span>
              </div>
              <p class="mt-0.5 text-[11px] leading-snug text-[var(--gj-muted)]">
                {{ topic.summary }}
              </p>
            </div>
          </div>
        </div>

        <!-- Stats (desktop only) -->
        <div v-if="displayStats" class="mt-3 hidden sm:block">
          <p class="mb-2 text-xs font-semibold text-[var(--gj-muted)]">
            {{ t('ai.aggregation.stats') }}
          </p>
          <div class="flex flex-wrap gap-x-6 gap-y-1 text-xs">
            <div
              v-for="([key, value]) in displayStats"
              :key="key"
              class="flex items-center gap-1.5"
            >
              <span class="text-[var(--gj-muted)]">{{ key }}</span>
              <span class="font-medium text-[var(--gj-text)]">{{ value }}</span>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
