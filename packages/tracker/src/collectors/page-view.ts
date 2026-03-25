import type { TrackerCore } from '../core'
import type { Collector } from './index'

export function createPageViewCollector(): Collector {
  let originalPushState: typeof history.pushState | undefined
  let originalReplaceState: typeof history.replaceState | undefined
  let popstateHandler: (() => void) | undefined

  function trackPageView(core: TrackerCore): void {
    core.push({
      event: 'page_view',
      category: 'auto',
      properties: {
        title: typeof document !== 'undefined' ? document.title : '',
        path: typeof location !== 'undefined' ? location.pathname + location.search : '',
      },
      page: typeof location !== 'undefined' ? location.pathname + location.search : '',
    })
  }

  return {
    install(core: TrackerCore) {
      // Track current page immediately
      trackPageView(core)

      popstateHandler = () => {
        trackPageView(core)
      }

      // Monkey-patch pushState
      originalPushState = history.pushState.bind(history)
      history.pushState = function (...args: Parameters<typeof history.pushState>) {
        originalPushState!(...args)
        trackPageView(core)
      }

      // Monkey-patch replaceState
      originalReplaceState = history.replaceState.bind(history)
      history.replaceState = function (...args: Parameters<typeof history.replaceState>) {
        originalReplaceState!(...args)
        trackPageView(core)
      }

      window.addEventListener('popstate', popstateHandler)
    },

    uninstall() {
      if (originalPushState !== undefined) {
        history.pushState = originalPushState
        originalPushState = undefined
      }
      if (originalReplaceState !== undefined) {
        history.replaceState = originalReplaceState
        originalReplaceState = undefined
      }
      if (popstateHandler !== undefined) {
        window.removeEventListener('popstate', popstateHandler)
        popstateHandler = undefined
      }
    },
  }
}
