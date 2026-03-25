const SEARCH_HISTORY_STORAGE_KEY = 'gj-community-search-history-v1'
const SEARCH_HISTORY_LIMIT = 10

function normalizeKeyword(value: string) {
  return value.trim().slice(0, 120)
}

export function useCommunitySearchHistory() {
  const history = useState<string[]>('community-search-history', () => [])
  const loaded = useState<boolean>('community-search-history-loaded', () => false)

  function persist() {
    if (!import.meta.client) {
      return
    }
    localStorage.setItem(SEARCH_HISTORY_STORAGE_KEY, JSON.stringify(history.value))
  }

  function ensureLoaded() {
    if (!import.meta.client || loaded.value) {
      return
    }

    loaded.value = true
    const raw = localStorage.getItem(SEARCH_HISTORY_STORAGE_KEY)
    if (!raw) {
      return
    }

    try {
      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed)) {
        return
      }
      history.value = parsed
        .map(item => (typeof item === 'string' ? normalizeKeyword(item) : ''))
        .filter(Boolean)
        .slice(0, SEARCH_HISTORY_LIMIT)
    }
    catch {
      history.value = []
    }
  }

  function add(keyword: string) {
    const normalized = normalizeKeyword(keyword)
    if (!normalized) {
      return
    }

    ensureLoaded()
    history.value = [
      normalized,
      ...history.value.filter(item => item !== normalized),
    ].slice(0, SEARCH_HISTORY_LIMIT)
    persist()
  }

  function remove(keyword: string) {
    const normalized = normalizeKeyword(keyword)
    if (!normalized) {
      return
    }

    ensureLoaded()
    history.value = history.value.filter(item => item !== normalized)
    persist()
  }

  function clear() {
    ensureLoaded()
    history.value = []
    persist()
  }

  return {
    add,
    clear,
    ensureLoaded,
    items: computed(() => history.value),
    remove,
  }
}
