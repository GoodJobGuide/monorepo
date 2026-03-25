/**
 * 通用列表页滚动位置保存/恢复。
 *
 * 使用方法：在列表页的 `<script setup>` 中调用 `useScrollRestore()`。
 *
 * 原理：
 * - onBeforeRouteLeave 时将当前 scrollTop 存入 useState（按 fullPath 索引）
 * - onMounted + nextTick 时恢复上次保存的 scrollTop
 *
 * 注意：已有自定义 scroll 恢复逻辑的页面（index / search / u/[userSlug]）不需要调用。
 */
export function useScrollRestore() {
  const route = useRoute()
  const cache = useState<Record<string, number>>('scroll-position-cache', () => ({}))

  function getContainer() {
    if (!import.meta.client)
      return null
    return document.querySelector<HTMLElement>('[data-main-scroll-container="1"]')
  }

  onMounted(async () => {
    await nextTick()
    const saved = cache.value[route.fullPath]
    if (saved != null && saved > 0) {
      const container = getContainer()
      if (container) {
        container.scrollTop = saved
      }
    }
  })

  onBeforeRouteLeave(() => {
    const container = getContainer()
    if (container) {
      cache.value = { ...cache.value, [route.fullPath]: container.scrollTop }
    }
  })
}
