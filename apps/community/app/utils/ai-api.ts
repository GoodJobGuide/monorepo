import { resolveCommunityRequestLanguageCode } from './community-api'

function getLanguageHeaders(): Record<string, string> {
  return { 'Accept-Language': resolveCommunityRequestLanguageCode() }
}

function getLangParam(): string {
  return resolveCommunityRequestLanguageCode()
}

export async function fetchPostSummary(baseURL: string, postId: string) {
  return await $fetch<{ data?: Record<string, unknown>, status?: string }>(`/ai/api/v1/posts/${postId}/summary`, {
    baseURL,
    headers: getLanguageHeaders(),
    params: { lang: getLangParam() },
    timeout: 5000,
  })
}

export function createSummaryEventSource(baseURL: string, postId: string): EventSource {
  const lang = getLangParam()
  return new EventSource(`${baseURL}/ai/api/v1/posts/${encodeURIComponent(postId)}/summary/stream?lang=${encodeURIComponent(lang)}`, { withCredentials: true })
}

export async function requestDeepAnalysis(baseURL: string, postId: string, signal?: AbortSignal): Promise<Response> {
  const lang = getLangParam()
  return await fetch(`${baseURL}/ai/api/v1/posts/${encodeURIComponent(postId)}/deep-analysis?lang=${encodeURIComponent(lang)}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Accept': 'text/event-stream', 'Accept-Language': lang },
    signal,
  })
}

export async function fetchBoardAggregation(baseURL: string, boardId: string, period: string) {
  return await $fetch<{ data?: Record<string, unknown>, status?: string }>(`/ai/api/v1/boards/${boardId}/aggregation`, {
    baseURL,
    headers: getLanguageHeaders(),
    params: { period, lang: getLangParam() },
    timeout: 5000,
  })
}

export function createAggregationEventSource(baseURL: string, boardId: string, period: string): EventSource {
  const lang = getLangParam()
  return new EventSource(`${baseURL}/ai/api/v1/boards/${encodeURIComponent(boardId)}/aggregation/stream?period=${encodeURIComponent(period)}&lang=${encodeURIComponent(lang)}`, { withCredentials: true })
}
