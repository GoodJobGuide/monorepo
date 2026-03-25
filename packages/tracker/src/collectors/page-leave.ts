import type { TrackerCore } from '../core'
import type { Collector } from './index'

export function createPageLeaveCollector(): Collector {
  let enterTime = 0
  let maxScrollPercent = 0

  let scrollHandler: (() => void) | undefined
  let beforeunloadHandler: (() => void) | undefined
  let visibilityHandler: (() => void) | undefined

  function getScrollPercent(): number {
    if (typeof document === 'undefined' || typeof window === 'undefined')
      return 0
    const scrollTop = window.scrollY || document.documentElement.scrollTop
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
    if (docHeight <= 0)
      return 100
    return Math.min(100, Math.round((scrollTop / docHeight) * 100))
  }

  function trackLeave(core: TrackerCore): void {
    const duration = Date.now() - enterTime
    core.push({
      event: 'page_leave',
      category: 'auto',
      properties: {
        duration,
        scrollDepth: maxScrollPercent,
      },
      page: typeof location !== 'undefined' ? location.pathname + location.search : '',
    })
    core.flushBeacon()
  }

  return {
    install(core: TrackerCore) {
      enterTime = Date.now()
      maxScrollPercent = 0

      scrollHandler = () => {
        const current = getScrollPercent()
        if (current > maxScrollPercent) {
          maxScrollPercent = current
        }
      }

      beforeunloadHandler = () => {
        trackLeave(core)
      }

      visibilityHandler = () => {
        if (document.visibilityState === 'hidden') {
          trackLeave(core)
        }
      }

      window.addEventListener('scroll', scrollHandler, { passive: true })
      window.addEventListener('beforeunload', beforeunloadHandler)
      document.addEventListener('visibilitychange', visibilityHandler)
    },

    uninstall() {
      if (scrollHandler !== undefined) {
        window.removeEventListener('scroll', scrollHandler)
        scrollHandler = undefined
      }
      if (beforeunloadHandler !== undefined) {
        window.removeEventListener('beforeunload', beforeunloadHandler)
        beforeunloadHandler = undefined
      }
      if (visibilityHandler !== undefined) {
        document.removeEventListener('visibilitychange', visibilityHandler)
        visibilityHandler = undefined
      }
    },
  }
}
