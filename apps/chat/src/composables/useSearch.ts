import type { Ref } from 'vue'
import type { ChatMessage } from '../types/index'
import { ref, watch } from 'vue'

const RE_SPECIAL_CHARS = /[.*+?^${}()|[\]\\]/g

interface UseSearchOptions {
  channelId: Ref<string | null>
  api: {
    searchMessages: (channelId: string, q: string, before?: string, limit?: number) => Promise<{ data: ChatMessage[] }>
  }
}

const PAGE_LIMIT = 20

export function useSearch(options: UseSearchOptions) {
  const { channelId, api } = options

  const query = ref('')
  const results: Ref<ChatMessage[]> = ref([])
  const isSearching = ref(false)
  const hasMore = ref(false)

  let debounceTimer: ReturnType<typeof setTimeout> | null = null

  function reset() {
    query.value = ''
    results.value = []
    isSearching.value = false
    hasMore.value = false
    if (debounceTimer) {
      clearTimeout(debounceTimer)
      debounceTimer = null
    }
  }

  async function search(): Promise<void> {
    const cid = channelId.value
    const q = query.value.trim()
    if (!cid || !q) {
      results.value = []
      hasMore.value = false
      return
    }

    isSearching.value = true
    try {
      const res = await api.searchMessages(cid, q, undefined, PAGE_LIMIT)
      results.value = res.data
      hasMore.value = res.data.length === PAGE_LIMIT
    }
    finally {
      isSearching.value = false
    }
  }

  async function loadMore(): Promise<void> {
    const cid = channelId.value
    const q = query.value.trim()
    if (!cid || !q || !hasMore.value || isSearching.value)
      return

    const last = results.value.at(-1)
    if (!last)
      return

    isSearching.value = true
    try {
      const res = await api.searchMessages(cid, q, last.id, PAGE_LIMIT)
      results.value = [...results.value, ...res.data]
      hasMore.value = res.data.length === PAGE_LIMIT
    }
    finally {
      isSearching.value = false
    }
  }

  function highlightText(text: string, keyword: string): string {
    if (!keyword.trim())
      return text
    const escaped = keyword.replace(RE_SPECIAL_CHARS, '\\$&')
    const RE_HIGHLIGHT = new RegExp(`(${escaped})`, 'gi')
    return text.replace(RE_HIGHLIGHT, '<mark>$1</mark>')
  }

  watch(query, () => {
    results.value = []
    hasMore.value = false
    if (debounceTimer)
      clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      void search()
    }, 300)
  })

  return { query, results, isSearching, hasMore, search, loadMore, reset, highlightText }
}
