<script setup lang="ts">
import type { CommunityLocaleKey } from '@/utils/i18n'
import { useAiSummary } from '@/composables/useAiSummary'

const props = defineProps<{
  postId: string
}>()

const { t } = useCommunityI18n()
const { languageCode } = useCommunityLanguage()

const postIdRef = computed(() => props.postId)
const { summary, isLoading, isStreaming, fromStream, hasError, fetchSummary } = useAiSummary(postIdRef)

const UI_STORAGE_KEY = 'gj-community-ui'
const isCollapsed = ref(false)

onMounted(() => {
  try {
    const stored = JSON.parse(localStorage.getItem(UI_STORAGE_KEY) || '{}')
    isCollapsed.value = stored.aiSummaryCollapsed === true
  }
  catch { /* ignore */ }
  fetchSummary()
})

// 语言切换时重新获取 AI 总结
watch(languageCode, () => fetchSummary())

function toggleCollapse() {
  isCollapsed.value = !isCollapsed.value
  try {
    const stored = JSON.parse(localStorage.getItem(UI_STORAGE_KEY) || '{}')
    stored.aiSummaryCollapsed = isCollapsed.value
    localStorage.setItem(UI_STORAGE_KEY, JSON.stringify(stored))
  }
  catch { /* ignore */ }
}

const showDeepAnalysis = ref(false)

const hasSummaryData = computed(() => summary.value || isStreaming.value || isLoading.value)

/** 打字机效果：流式生成完成后逐字显示摘要 */
const typedText = ref('')
const isTyping = ref(false)
let typeTimer: ReturnType<typeof setInterval> | null = null

const displayedSummary = computed(() => isTyping.value ? typedText.value : summary.value?.summary ?? '')
/** 打字机完成或缓存直接返回时，显示其余内容 */
const showDetails = computed(() => summary.value && !isTyping.value)

watch(() => summary.value, (val) => {
  if (!val?.summary)
    return
  if (!fromStream.value) {
    // 缓存命中，直接显示
    typedText.value = val.summary
    return
  }
  // 流式完成，启动打字机
  isTyping.value = true
  typedText.value = ''
  let idx = 0
  const text = val.summary
  typeTimer = setInterval(() => {
    idx += 2
    typedText.value = text.slice(0, idx)
    if (idx >= text.length) {
      clearInterval(typeTimer!)
      typeTimer = null
      isTyping.value = false
    }
  }, 16)
})

onUnmounted(() => {
  if (typeTimer)
    clearInterval(typeTimer)
})

/** LLM 输出的 key → i18n key 映射 */
const DIMENSION_I18N_MAP: Record<string, string> = {
  informationContent: 'ai.dimensions.informationDensity',
  emotionalTendency: 'ai.dimensions.sentiment',
  credibility: 'ai.dimensions.credibility',
  professionalism: 'ai.dimensions.professionalism',
  operability: 'ai.dimensions.actionability',
  sentiment: 'ai.dimensions.sentiment',
  information: 'ai.dimensions.informationDensity',
  actionability: 'ai.dimensions.actionability',
  relevance: 'ai.dimensions.relevance',
  clarity: 'ai.dimensions.clarity',
  depth: 'ai.dimensions.depth',
  objectivity: 'ai.dimensions.objectivity',
  信息量: 'ai.dimensions.informationDensity',
  情感倾向: 'ai.dimensions.sentiment',
  可信度: 'ai.dimensions.credibility',
  专业度: 'ai.dimensions.professionalism',
  可操作性: 'ai.dimensions.actionability',
  相关性: 'ai.dimensions.relevance',
  清晰度: 'ai.dimensions.clarity',
  深度: 'ai.dimensions.depth',
  客观性: 'ai.dimensions.objectivity',
}

function dimensionLabel(key: string): string {
  const i18nKey = DIMENSION_I18N_MAP[key]
  return i18nKey ? t(i18nKey as CommunityLocaleKey) : key
}

function qualityText(label: string): string {
  const i18nKey = `ai.quality.${label}` as CommunityLocaleKey
  const translated = t(i18nKey)
  return translated !== i18nKey ? translated : label
}

/** 评分 0-100，>=70 绿色, >=40 黄色, <40 红色 */
function scoreColor(score: number): string {
  if (score >= 70)
    return 'var(--gj-success)'
  if (score >= 40)
    return 'var(--gj-warning)'
  return 'var(--gj-danger)'
}
</script>

<template>
  <div
    v-if="hasSummaryData && !hasError"
    class="my-4 border-b border-t border-[var(--gj-divider)] bg-[var(--gj-elevated)] transition-all"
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
        <span class="text-xs font-semibold text-[var(--gj-text)]">{{ t('ai.summary.title') }}</span>
        <span class="text-[10px] text-[var(--gj-muted)]">{{ t('ai.summary.disclaimer') }}</span>
      </div>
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

    <!-- Content (collapsible) -->
    <div v-show="!isCollapsed" class="px-4 pb-4">
      <!-- Loading state -->
      <div v-if="isLoading && !isStreaming" class="flex items-center gap-2 text-xs text-[var(--gj-muted)]">
        <div class="h-3 w-3 animate-spin rounded-full border-2 border-[var(--gj-primary)] border-t-transparent" />
        {{ t('ai.summary.loading') }}
      </div>

      <!-- Streaming state (loading until done) -->
      <div v-else-if="isStreaming" class="flex items-center gap-2 text-xs text-[var(--gj-muted)]">
        <div class="h-3 w-3 animate-spin rounded-full border-2 border-[var(--gj-primary)] border-t-transparent" />
        {{ t('ai.summary.loading') }}
      </div>

      <!-- Summary content -->
      <template v-else-if="summary">
        <!-- One-line summary (with typewriter effect) -->
        <p class="text-sm leading-relaxed text-[var(--gj-text)]">
          {{ displayedSummary }}<span v-if="isTyping" class="animate-pulse">▌</span>
        </p>

        <!-- Key points (wait for typewriter to finish) -->
        <div v-if="showDetails && summary.keyPoints?.length" class="mt-3 flex flex-wrap gap-2">
          <span
            v-for="(point, i) in summary.keyPoints"
            :key="i"
            class="rounded-full bg-[var(--gj-chip)] px-3 py-1 text-xs text-[var(--gj-text)]"
          >
            {{ point }}
          </span>
        </div>

        <!-- Dimensions (responsive) -->
        <div
          v-if="showDetails && summary.dimensions && Object.keys(summary.dimensions).length"
          class="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs"
        >
          <div
            v-for="(score, key) in summary.dimensions"
            :key="key"
            class="flex items-center gap-1.5"
          >
            <span class="text-[var(--gj-muted)]">{{ dimensionLabel(String(key)) }}</span>
            <div class="flex items-center gap-1">
              <div class="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--gj-border)]">
                <div
                  class="h-full rounded-full transition-all"
                  :style="{ width: `${score}%`, backgroundColor: scoreColor(score) }"
                />
              </div>
              <span class="font-medium" :style="{ color: scoreColor(score) }">{{ score }}</span>
            </div>
          </div>
        </div>

        <!-- Quality label -->
        <div v-if="showDetails && summary.qualityLabel" class="mt-3">
          <span class="rounded-full bg-[var(--gj-primary)]/10 px-3 py-1 text-xs font-medium text-[var(--gj-primary)]">
            {{ qualityText(summary.qualityLabel) }}
          </span>
        </div>

        <!-- Deep analysis -->
        <template v-if="false">
          <AiDeepAnalysis v-if="showDeepAnalysis" :post-id="postId" />
          <button
            v-else
            class="mt-3 flex items-center gap-1.5 text-xs text-[var(--gj-muted)] transition-colors hover:text-[var(--gj-primary)]"
            @click="showDeepAnalysis = true"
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
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <span>{{ t('ai.deepAnalysis.title') }}</span>
          </button>
        </template>
      </template>
    </div>
  </div>
</template>
