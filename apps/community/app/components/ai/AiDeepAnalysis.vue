<script setup lang="ts">
import type { CommunityLocaleKey } from '@/utils/i18n'
import { useAiDeepAnalysis } from '@/composables/useAiDeepAnalysis'

const props = defineProps<{
  postId: string
}>()

const { t } = useCommunityI18n()

const postIdRef = computed(() => props.postId)
const {
  isAnalyzing,
  statusMessage,
  searchQueries,
  sources,
  verifications,
  streamContent,
  credibilityScore,
  hasError,
  errorMessage,
  startAnalysis,
} = useAiDeepAnalysis(postIdRef, t)

onMounted(() => {
  startAnalysis()
})

const VERIFICATION_LABEL_KEYS: Record<string, string> = {
  confirmed: 'ai.deepAnalysis.verified',
  partially_confirmed: 'ai.deepAnalysis.partiallyVerified',
  unconfirmed: 'ai.deepAnalysis.unverified',
  contradicted: 'ai.deepAnalysis.contradicted',
}

const VERIFICATION_COLORS: Record<string, string> = {
  confirmed: 'var(--gj-success)',
  partially_confirmed: 'var(--gj-warning)',
  unconfirmed: 'var(--gj-muted)',
  contradicted: 'var(--gj-danger)',
}

function getScoreColor(score: number): string {
  if (score >= 70)
    return 'var(--gj-success)'
  if (score >= 40)
    return 'var(--gj-warning)'
  return 'var(--gj-danger)'
}

const showSources = ref(false)
</script>

<template>
  <div class="mt-3">
    <div class="space-y-3">
      <!-- Status phase -->
      <div
        v-if="isAnalyzing && statusMessage"
        class="flex items-center gap-2 text-xs text-[var(--gj-muted)]"
      >
        <div class="h-3 w-3 animate-spin rounded-full border-2 border-[var(--gj-primary)] border-t-transparent" />
        {{ statusMessage }}
      </div>

      <!-- Search queries -->
      <div v-if="searchQueries.length" class="space-y-1.5">
        <p class="text-[10px] font-medium uppercase tracking-wide text-[var(--gj-muted)]">
          {{ t('ai.deepAnalysis.searchKeywords') }}
        </p>
        <div class="flex flex-wrap gap-1.5">
          <span
            v-for="(query, i) in searchQueries"
            :key="i"
            class="rounded-full bg-[var(--gj-chip)] px-2.5 py-0.5 text-xs text-[var(--gj-text)]"
          >
            {{ query }}
          </span>
        </div>
      </div>

      <!-- Sources -->
      <div v-if="sources.length">
        <button
          class="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-[var(--gj-muted)] transition-colors hover:text-[var(--gj-text)]"
          @click="showSources = !showSources"
        >
          <span>{{ t('ai.deepAnalysis.sources', { count: sources.length }) }}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="transition-transform"
            :class="{ 'rotate-180': showSources }"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
        <div v-show="showSources" class="mt-1.5 space-y-1.5">
          <a
            v-for="(source, i) in sources"
            :key="i"
            :href="source.url"
            target="_blank"
            rel="noopener noreferrer"
            class="block border-b border-[var(--gj-divider)] py-2 transition-colors last:border-b-0 hover:bg-[var(--gj-hover)]"
          >
            <p class="text-xs font-medium text-[var(--gj-primary)]">
              {{ source.title }}
            </p>
            <p class="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-[var(--gj-muted)]">
              {{ source.snippet }}
            </p>
          </a>
        </div>
      </div>

      <!-- Streaming content -->
      <div
        v-if="streamContent"
        class="whitespace-pre-wrap text-sm leading-relaxed text-[var(--gj-text)]"
      >
        {{ streamContent }}<span v-if="isAnalyzing" class="animate-pulse">▌</span>
      </div>

      <!-- Verification results -->
      <div v-if="verifications.length" class="space-y-2">
        <p class="text-[10px] font-medium uppercase tracking-wide text-[var(--gj-muted)]">
          {{ t('ai.deepAnalysis.factCheck') }}
        </p>
        <div
          v-for="(item, i) in verifications"
          :key="i"
          class="border-b border-[var(--gj-divider)] py-2 last:border-b-0"
        >
          <div class="flex items-start gap-2">
            <span
              class="mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium leading-none text-white"
              :style="{ backgroundColor: VERIFICATION_COLORS[item.result] || 'var(--gj-muted)' }"
            >
              {{ VERIFICATION_LABEL_KEYS[item.result] ? t((VERIFICATION_LABEL_KEYS[item.result] || 'ai.deepAnalysis.unverified') as CommunityLocaleKey) : item.result }}
            </span>
            <p class="text-xs leading-relaxed text-[var(--gj-text)]">
              {{ item.point }}
            </p>
          </div>
          <p
            v-if="item.evidence"
            class="mt-1 pl-[calc(2rem+8px)] text-[11px] leading-relaxed text-[var(--gj-muted)]"
          >
            {{ item.evidence }}
          </p>
        </div>
      </div>

      <!-- Credibility score -->
      <div
        v-if="credibilityScore !== null"
        class="flex items-center gap-3 pt-1"
      >
        <p class="text-[10px] font-medium uppercase tracking-wide text-[var(--gj-muted)]">
          {{ t('ai.deepAnalysis.credibilityScore') }}
        </p>
        <div class="flex items-center gap-2">
          <div class="h-1.5 w-24 overflow-hidden rounded-full bg-[var(--gj-border)]">
            <div
              class="h-full rounded-full transition-all"
              :style="{ width: `${credibilityScore}%`, backgroundColor: getScoreColor(credibilityScore) }"
            />
          </div>
          <span
            class="text-xs font-semibold"
            :style="{ color: getScoreColor(credibilityScore) }"
          >
            {{ credibilityScore }}
          </span>
        </div>
      </div>

      <!-- Error state -->
      <div
        v-if="hasError"
        class="flex items-center gap-2 text-xs text-[var(--gj-danger)]"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <span>{{ errorMessage }}</span>
        <button
          class="ml-1 text-[var(--gj-muted)] underline transition-colors hover:text-[var(--gj-text)]"
          @click="startAnalysis"
        >
          {{ t('common.retry') }}
        </button>
      </div>
    </div>
  </div>
</template>
