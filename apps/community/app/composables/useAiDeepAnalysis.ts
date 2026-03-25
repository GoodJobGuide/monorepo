import type { Ref } from 'vue'
import { onUnmounted, ref } from 'vue'
import { requestDeepAnalysis } from '../utils/ai-api'

interface SourceItem {
  url: string
  title: string
  snippet: string
}

interface VerificationItem {
  point: string
  result: string
  evidence: string
}

/** Maps backend status keys to locale keys */
const STATUS_LOCALE_KEYS: Record<string, string> = {
  loading_post: 'ai.deepAnalysis.statusLoading',
  checking_cache: 'ai.deepAnalysis.statusCache',
  checking_rate_limit: 'ai.deepAnalysis.statusRateLimit',
  searching: 'ai.deepAnalysis.statusSearching',
  analyzing: 'ai.deepAnalysis.statusAnalyzing',
}

export function useAiDeepAnalysis(postId: Ref<string>, t: (key: any, params?: Record<string, string | number>) => string) {
  const isAnalyzing = ref(false)
  const statusMessage = ref('')
  const searchQueries = ref<string[]>([])
  const sources = ref<SourceItem[]>([])
  const verifications = ref<VerificationItem[]>([])
  const streamContent = ref('')
  const credibilityScore = ref<number | null>(null)
  const analysisResult = ref<Record<string, unknown> | null>(null)
  const hasError = ref(false)
  const errorMessage = ref('')

  let abortController: AbortController | null = null

  function reset() {
    abortController?.abort()
    abortController = null
    statusMessage.value = ''
    searchQueries.value = []
    sources.value = []
    verifications.value = []
    streamContent.value = ''
    credibilityScore.value = null
    analysisResult.value = null
    hasError.value = false
    errorMessage.value = ''
  }

  function handleEvent(event: string, data: string) {
    let parsed: Record<string, unknown>
    try {
      parsed = JSON.parse(data)
    }
    catch {
      return
    }

    switch (event) {
      case 'status': {
        const msg = parsed.message as string
        const localeKey = STATUS_LOCALE_KEYS[msg]
        statusMessage.value = localeKey ? t(localeKey) : msg
        break
      }
      case 'searching': {
        if (parsed.query)
          searchQueries.value.push(parsed.query as string)
        break
      }
      case 'source': {
        sources.value.push({
          url: parsed.url as string,
          title: parsed.title as string,
          snippet: parsed.snippet as string,
        })
        break
      }
      case 'verification': {
        verifications.value.push({
          point: parsed.point as string,
          result: parsed.result as string,
          evidence: parsed.evidence as string,
        })
        break
      }
      case 'chunk': {
        if (parsed.content)
          streamContent.value += parsed.content as string
        break
      }
      case 'done': {
        isAnalyzing.value = false
        if (parsed.result) {
          analysisResult.value = parsed.result as Record<string, unknown>
          const score = (parsed.result as Record<string, unknown>).credibilityScore
          if (typeof score === 'number')
            credibilityScore.value = score
        }
        break
      }
      case 'error': {
        isAnalyzing.value = false
        hasError.value = true
        errorMessage.value = (parsed.message as string) || (parsed.error as string) || t('ai.deepAnalysis.errorFailed')
        break
      }
    }
  }

  async function parseSSEStream(reader: ReadableStreamDefaultReader<Uint8Array>) {
    const decoder = new TextDecoder()
    let buffer = ''
    let currentEvent = 'message'

    while (true) {
      const { done, value } = await reader.read()
      if (done)
        break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (line.startsWith('event: ')) {
          currentEvent = line.slice(7).trim()
        }
        else if (line.startsWith('data: ')) {
          const data = line.slice(6)
          handleEvent(currentEvent, data)
          currentEvent = 'message'
        }
      }
    }

    // Process remaining buffer
    if (buffer.trim()) {
      const lines = buffer.split('\n')
      for (const line of lines) {
        if (line.startsWith('event: ')) {
          currentEvent = line.slice(7).trim()
        }
        else if (line.startsWith('data: ')) {
          const data = line.slice(6)
          handleEvent(currentEvent, data)
        }
      }
    }
  }

  async function startAnalysis() {
    if (isAnalyzing.value)
      return

    reset()
    isAnalyzing.value = true
    abortController = new AbortController()

    const runtimeConfig = useRuntimeConfig()

    try {
      const response = await requestDeepAnalysis(
        runtimeConfig.public.gatewayApiBase,
        postId.value,
        abortController.signal,
      )

      if (!response.ok) {
        isAnalyzing.value = false
        hasError.value = true
        errorMessage.value = response.status === 429
          ? t('ai.deepAnalysis.errorRateLimit')
          : t('common.requestFailed')
        return
      }

      const reader = response.body?.getReader()
      if (!reader) {
        isAnalyzing.value = false
        hasError.value = true
        errorMessage.value = t('ai.deepAnalysis.errorNoData')
        return
      }

      await parseSSEStream(reader)
    }
    catch (err) {
      if ((err as Error).name !== 'AbortError') {
        isAnalyzing.value = false
        hasError.value = true
        errorMessage.value = t('ai.deepAnalysis.errorNetwork')
      }
    }
  }

  onUnmounted(() => {
    abortController?.abort()
  })

  return {
    isAnalyzing,
    statusMessage,
    searchQueries,
    sources,
    verifications,
    streamContent,
    credibilityScore,
    analysisResult,
    hasError,
    errorMessage,
    startAnalysis,
  }
}
