const STORAGE_KEY = 'gj-community-recent-visits-v1'
const VISIT_LIMIT = 5

export interface RecentVisitItem {
  id: string
  title: string
  boardName: string
  boardSlug: string
  visitedAt: number
}

export function useCommunityRecentVisits() {
  const visits = useState<RecentVisitItem[]>('community-recent-visits', () => [])
  const loaded = useState<boolean>('community-recent-visits-loaded', () => false)

  function persist() {
    if (!import.meta.client) {
      return
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(visits.value))
  }

  function ensureLoaded() {
    if (!import.meta.client || loaded.value) {
      return
    }

    loaded.value = true
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return
    }

    try {
      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed)) {
        return
      }
      visits.value = parsed
        .filter((item: unknown) => item && typeof item === 'object' && 'id' in item && 'title' in item)
        .slice(0, VISIT_LIMIT)
    }
    catch {
      visits.value = []
    }
  }

  function add(item: Omit<RecentVisitItem, 'visitedAt'>) {
    ensureLoaded()
    visits.value = [
      { ...item, visitedAt: Date.now() },
      ...visits.value.filter(v => v.id !== item.id),
    ].slice(0, VISIT_LIMIT)
    persist()
  }

  function clear() {
    visits.value = []
    loaded.value = false
    if (import.meta.client) {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  return {
    add,
    clear,
    ensureLoaded,
    items: computed(() => visits.value),
  }
}
