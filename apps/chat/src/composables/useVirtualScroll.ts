import type { Ref } from 'vue'
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

interface VirtualScrollItem {
  id: string
  type: string
  content: string | null
  metadata: Record<string, unknown> | null
}

interface UseVirtualScrollOptions {
  containerRef: Ref<HTMLElement | null>
  items: Ref<VirtualScrollItem[]>
  estimateHeight?: (item: { type: string, content: string | null }) => number
  /** Number of items to render outside the visible viewport on each side (default: 10) */
  buffer?: number
  /** Called when the user scrolls near the top to load older messages */
  onLoadMore?: () => Promise<void>
  /** Pixels from top that trigger onLoadMore (default: 200) */
  loadMoreThreshold?: number
}

interface UseVirtualScrollReturn {
  visibleRange: Ref<{ start: number, end: number }>
  totalHeight: Ref<number>
  /** translateY offset for the visible-items container */
  offsetY: Ref<number>
  isAtBottom: Ref<boolean>
  isLoadingMore: Ref<boolean>
  scrollToBottom: (smooth?: boolean) => void
  scrollToMessage: (messageId: string) => void
  /** Call this from each rendered message element so the composable can measure it */
  onItemRendered: (id: string, el: HTMLElement) => void
}

// ---------------------------------------------------------------------------
// Default height estimator
// ---------------------------------------------------------------------------

function defaultEstimateHeight(item: { type: string, content: string | null }): number {
  switch (item.type) {
    case 'image': return 200
    case 'file': return 72
    case 'voice': return 56
    case 'system': return 40
    case 'text':
    default: {
      const length = item.content?.length ?? 0
      return 60 + Math.ceil(length / 40) * 20
    }
  }
}

// ---------------------------------------------------------------------------
// Composable
// ---------------------------------------------------------------------------

export function useVirtualScroll(options: UseVirtualScrollOptions): UseVirtualScrollReturn {
  const {
    containerRef,
    items,
    estimateHeight = defaultEstimateHeight,
    buffer = 10,
    onLoadMore,
    loadMoreThreshold = 200,
  } = options

  // ── Reactive state ────────────────────────────────────────────────────────
  const visibleRange = ref<{ start: number, end: number }>({ start: 0, end: 0 })
  const totalHeight = ref(0)
  const offsetY = ref(0)
  const isAtBottom = ref(true)
  const isLoadingMore = ref(false)

  // ── Internal bookkeeping ──────────────────────────────────────────────────
  /** Measured height cache: item.id → px */
  const heightCache = new Map<string, number>()
  /** Active ResizeObserver for each rendered item */
  const resizeObservers = new Map<string, ResizeObserver>()
  /** Element reference for each observed item — avoid recreating observers */
  const observedElements = new Map<string, HTMLElement>()
  /**
   * Prefix-sum array of item top offsets.
   * topOffsets[i] = sum of heights of items 0..i-1.
   * Length is items.length + 1.
   */
  let topOffsets: number[] = [0]
  /** RAF id for the scroll handler debounce */
  let rafHandle: number | null = null
  /** RAF id for batched height updates from onItemRendered / ResizeObserver */
  let heightUpdateRaf: number | null = null
  /** Item count from the previous render, used to detect prepend/append */
  let prevItemCount = 0
  /** Total height from the previous render, used to compute prepend delta */
  let prevTotalHeight = 0
  /** First item id from the previous render, used to detect prepend vs append */
  let prevFirstItemId: string | undefined

  // ── Height helpers ────────────────────────────────────────────────────────

  function getItemHeight(item: VirtualScrollItem): number {
    return heightCache.get(item.id) ?? estimateHeight(item)
  }

  function rebuildOffsets(): void {
    const arr = items.value
    const len = arr.length
    const offsets: number[] = Array.from({ length: len + 1 })
    offsets[0] = 0
    for (let i = 0; i < len; i++) {
      const item = arr[i]
      const h = item !== undefined ? getItemHeight(item) : 0
      offsets[i + 1] = (offsets[i] ?? 0) + h
    }
    topOffsets = offsets
    totalHeight.value = offsets[len] ?? 0
  }

  // ── Batched height update ─────────────────────────────────────────────────

  /** Schedule a batched rebuildOffsets + updateVisibleRange via RAF */
  function scheduleHeightUpdate(): void {
    if (heightUpdateRaf !== null)
      return
    heightUpdateRaf = requestAnimationFrame(() => {
      heightUpdateRaf = null
      rebuildOffsets()
      updateVisibleRange()
    })
  }

  // ── Visible range ─────────────────────────────────────────────────────────

  /**
   * Binary search: find the first item index whose bottom edge is at or below
   * `scrollTop` (i.e. the topmost partially-visible item).
   */
  function binarySearchFirst(scrollTop: number): number {
    const len = topOffsets.length - 2 // max valid item index
    if (len < 0)
      return 0
    let lo = 0
    let hi = len
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if ((topOffsets[mid + 1] ?? 0) <= scrollTop) {
        lo = mid + 1
      }
      else {
        hi = mid
      }
    }
    return lo
  }

  function updateVisibleRange(): void {
    const container = containerRef.value
    const len = items.value.length

    if (!container || len === 0) {
      visibleRange.value = { start: 0, end: 0 }
      offsetY.value = 0
      return
    }

    const scrollTop = container.scrollTop
    const viewportBottom = scrollTop + container.clientHeight

    const first = binarySearchFirst(scrollTop)
    const start = Math.max(0, first - buffer)

    // Walk forward to find the last visible item
    let last = first
    while (last < len - 1 && (topOffsets[last + 1] ?? 0) < viewportBottom) {
      last++
    }
    const end = Math.min(len, last + 1 + buffer)

    visibleRange.value = { start, end }
    offsetY.value = topOffsets[start] ?? 0
  }

  // ── Bottom detection ──────────────────────────────────────────────────────

  function checkIsAtBottom(): void {
    const container = containerRef.value
    if (!container) {
      isAtBottom.value = true
      return
    }
    const distFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight
    isAtBottom.value = distFromBottom <= 50
  }

  // ── Scroll to bottom ──────────────────────────────────────────────────────

  function scrollToBottom(smooth = false): void {
    const container = containerRef.value
    if (!container)
      return
    container.scrollTo({
      top: container.scrollHeight,
      behavior: smooth ? 'smooth' : 'instant',
    })
    isAtBottom.value = true
  }

  // ── Load more (prepend) ───────────────────────────────────────────────────

  async function triggerLoadMore(): Promise<void> {
    if (isLoadingMore.value || !onLoadMore)
      return
    const container = containerRef.value

    // Capture scroll anchor before load
    const scrollTopBefore = container?.scrollTop ?? 0
    const scrollHeightBefore = container?.scrollHeight ?? 0

    isLoadingMore.value = true
    try {
      await onLoadMore()
    }
    finally {
      isLoadingMore.value = false
    }

    // After items are prepended, restore visual position
    await nextTick()
    if (container) {
      const scrollHeightAfter = container.scrollHeight
      const delta = scrollHeightAfter - scrollHeightBefore
      if (delta > 0) {
        container.scrollTop = scrollTopBefore + delta
      }
    }
    updateVisibleRange()
  }

  // ── Scroll event handler ──────────────────────────────────────────────────

  function handleScroll(): void {
    if (rafHandle !== null)
      return
    rafHandle = requestAnimationFrame(() => {
      rafHandle = null
      checkIsAtBottom()
      updateVisibleRange()

      const container = containerRef.value
      if (
        container
        && container.scrollTop < loadMoreThreshold
        && !isLoadingMore.value
        && onLoadMore
      ) {
        void triggerLoadMore()
      }
    })
  }

  // ── Items change handler ──────────────────────────────────────────────────

  function onItemsChanged(): void {
    const newItems = items.value
    const newCount = newItems.length
    const delta = newCount - prevItemCount

    if (delta === 0) {
      // In-place replacement (e.g. message edit)
      rebuildOffsets()
      updateVisibleRange()
      prevItemCount = newCount
      prevTotalHeight = totalHeight.value
      prevFirstItemId = newItems[0]?.id
      return
    }

    if (delta > 0) {
      // Items added — determine if prepend or append by comparing first-item id
      const newFirstId = newItems[0]?.id
      const isPrepend = prevFirstItemId !== undefined && prevFirstItemId !== newFirstId

      if (isPrepend) {
        // Anchor scroll: preserve current visual position
        const container = containerRef.value
        const scrollTopBefore = container?.scrollTop ?? 0
        const heightBefore = prevTotalHeight

        rebuildOffsets()

        const heightAfter = totalHeight.value
        const heightDelta = heightAfter - heightBefore
        if (container && heightDelta > 0) {
          container.scrollTop = scrollTopBefore + heightDelta
        }
        updateVisibleRange()
      }
      else {
        // Append — new messages at bottom
        rebuildOffsets()
        updateVisibleRange()
        if (isAtBottom.value) {
          void nextTick(() => scrollToBottom(false))
        }
      }
    }
    else {
      // Items removed
      rebuildOffsets()
      updateVisibleRange()
    }

    prevFirstItemId = newItems[0]?.id
    prevItemCount = newCount
    prevTotalHeight = totalHeight.value
  }

  // ── onItemRendered ────────────────────────────────────────────────────────

  function onItemRendered(id: string, el: HTMLElement): void {
    // Skip if we're already observing the exact same element
    if (observedElements.get(id) === el) {
      return
    }
    observedElements.set(id, el)

    // Measure on first render
    const measured = el.offsetHeight
    if (measured > 0 && heightCache.get(id) !== measured) {
      heightCache.set(id, measured)
      scheduleHeightUpdate()
    }

    // Disconnect existing observer
    const existing = resizeObservers.get(id)
    if (existing) {
      existing.disconnect()
    }

    const observer = new ResizeObserver(() => {
      // Use offsetHeight to include padding/border
      const newHeight = el.offsetHeight
      if (newHeight > 0 && heightCache.get(id) !== newHeight) {
        heightCache.set(id, newHeight)
        scheduleHeightUpdate()
      }
    })
    observer.observe(el)
    resizeObservers.set(id, observer)
  }

  // ── scrollToMessage ───────────────────────────────────────────────────────

  function scrollToMessage(messageId: string): void {
    const idx = items.value.findIndex(item => item.id === messageId)
    if (idx === -1)
      return

    rebuildOffsets()
    const top = topOffsets[idx] ?? 0
    const container = containerRef.value
    if (!container)
      return

    container.scrollTo({ top, behavior: 'smooth' })
    setTimeout(updateVisibleRange, 400)
  }

  // ── Observer cleanup ──────────────────────────────────────────────────────

  function disconnectObserver(id: string): void {
    const obs = resizeObservers.get(id)
    if (obs) {
      obs.disconnect()
      resizeObservers.delete(id)
    }
    observedElements.delete(id)
  }

  function disconnectAllObservers(): void {
    for (const [id] of resizeObservers) {
      disconnectObserver(id)
    }
  }

  // ── Lifecycle ─────────────────────────────────────────────────────────────

  onMounted(() => {
    prevItemCount = items.value.length
    prevFirstItemId = items.value[0]?.id
    rebuildOffsets()
    prevTotalHeight = totalHeight.value
    updateVisibleRange()

    const container = containerRef.value
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true })
      scrollToBottom(false)
    }
  })

  onUnmounted(() => {
    const container = containerRef.value
    if (container) {
      container.removeEventListener('scroll', handleScroll)
    }
    if (rafHandle !== null) {
      cancelAnimationFrame(rafHandle)
      rafHandle = null
    }
    if (heightUpdateRaf !== null) {
      cancelAnimationFrame(heightUpdateRaf)
      heightUpdateRaf = null
    }
    disconnectAllObservers()
  })

  // Watch for both array reference changes AND in-place mutations (push/splice)
  watch(
    [() => items.value, () => items.value.length],
    () => {
      onItemsChanged()
    },
    { flush: 'post' },
  )

  // Garbage-collect observers for items that have been removed from the list
  watch(
    () => items.value.length,
    () => {
      const idSet = new Set<string>()
      for (const item of items.value) {
        idSet.add(item.id)
      }
      for (const [id] of resizeObservers) {
        if (!idSet.has(id)) {
          disconnectObserver(id)
          heightCache.delete(id)
        }
      }
    },
    { flush: 'post' },
  )

  return {
    visibleRange,
    totalHeight,
    offsetY,
    isAtBottom,
    isLoadingMore,
    scrollToBottom,
    scrollToMessage,
    onItemRendered,
  }
}
