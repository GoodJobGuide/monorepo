import type { Ref } from 'vue'
import { onUnmounted, ref } from 'vue'
import { createSummaryEventSource, fetchPostSummary } from '../utils/ai-api'

export function useAiSummary(postId: Ref<string>) {
  const summary = ref<{
    summary: string | null
    keyPoints: string[] | null
    dimensions: Record<string, number> | null
    qualityLabel: string | null
  } | null>(null)
  const isLoading = ref(false)
  const isStreaming = ref(false)
  /** 是否通过流式生成得到结果（用于触发打字机动画） */
  const fromStream = ref(false)
  const hasError = ref(false)
  let eventSource: EventSource | null = null

  async function fetchSummary() {
    // 关闭可能存在的旧 SSE 连接
    eventSource?.close()
    eventSource = null

    const runtimeConfig = useRuntimeConfig()
    summary.value = null
    isLoading.value = true
    isStreaming.value = false
    hasError.value = false
    fromStream.value = false
    try {
      const result = await fetchPostSummary(runtimeConfig.public.gatewayApiBase, postId.value)
      if (result.data) {
        summary.value = result.data as unknown as typeof summary.value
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
    eventSource = createSummaryEventSource(runtimeConfig.public.gatewayApiBase, postId.value)

    eventSource.addEventListener('chunk', () => {
      // LLM 输出 JSON，chunk 内容不直接展示，仅保持连接活跃
    })

    eventSource.addEventListener('done', (e) => {
      try {
        summary.value = JSON.parse((e as MessageEvent).data)
        fromStream.value = true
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

  onUnmounted(() => {
    eventSource?.close()
  })

  return { summary, isLoading, isStreaming, fromStream, hasError, fetchSummary }
}
