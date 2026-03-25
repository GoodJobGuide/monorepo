import type { Ref } from 'vue'
import { onUnmounted, ref } from 'vue'
import { createAggregationEventSource, fetchBoardAggregation } from '../utils/ai-api'

interface AggregationHotTopic {
  title: string
  count: number
  summary: string
}

interface AggregationData {
  summary: string | null
  hotTopics: AggregationHotTopic[] | null
  trendAnalysis: Record<string, unknown> | null
  stats: Record<string, number> | null
  periodStart: string
  periodEnd: string
}

export function useAiBoardAggregation(boardId: Ref<string>) {
  const aggregation = ref<AggregationData | null>(null)
  const isLoading = ref(false)
  const isStreaming = ref(false)
  const streamContent = ref('')
  const hasError = ref(false)
  const period = ref<'daily' | 'weekly'>('weekly')
  let eventSource: EventSource | null = null

  async function fetchAggregation() {
    if (!boardId.value)
      return
    const runtimeConfig = useRuntimeConfig()
    isLoading.value = true
    hasError.value = false
    try {
      const result = await fetchBoardAggregation(runtimeConfig.public.gatewayApiBase, boardId.value, period.value)
      if (result.data) {
        aggregation.value = result.data as unknown as AggregationData
      }
      else if (result.status === 'generating') {
        startStream()
      }
    }
    catch {
      hasError.value = true
    }
    finally {
      isLoading.value = false
    }
  }

  function startStream() {
    const runtimeConfig = useRuntimeConfig()
    isStreaming.value = true
    streamContent.value = ''
    eventSource?.close()
    eventSource = createAggregationEventSource(runtimeConfig.public.gatewayApiBase, boardId.value, period.value)

    eventSource.addEventListener('chunk', (e) => {
      try {
        const data = JSON.parse((e as MessageEvent).data)
        if (data.content)
          streamContent.value += data.content
      }
      catch { /* ignore malformed chunk */ }
    })

    eventSource.addEventListener('done', (e) => {
      try {
        aggregation.value = JSON.parse((e as MessageEvent).data)
      }
      catch { /* ignore */ }
      isStreaming.value = false
      eventSource?.close()
    })

    eventSource.addEventListener('error', () => {
      isStreaming.value = false
      hasError.value = true
      eventSource?.close()
    })
  }

  function switchPeriod(p: 'daily' | 'weekly') {
    if (period.value === p)
      return
    period.value = p
    aggregation.value = null
    streamContent.value = ''
    eventSource?.close()
    void fetchAggregation()
  }

  onUnmounted(() => {
    eventSource?.close()
  })

  return { aggregation, isLoading, isStreaming, streamContent, hasError, period, fetchAggregation, switchPeriod }
}
