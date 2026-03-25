import type { TrackerCore } from '../core'
import type { Collector } from './index'

const INACTIVITY_TIMEOUT = 30 * 60 * 1000 // 30 minutes

export function createSessionCollector(): Collector {
  let sessionStartTime = 0
  let pageCount = 1
  let inactivityTimer: ReturnType<typeof setTimeout> | undefined

  let activityHandler: (() => void) | undefined
  let popstateHandler: (() => void) | undefined
  let coreRef: TrackerCore | undefined

  function resetInactivityTimer(): void {
    if (inactivityTimer !== undefined) {
      clearTimeout(inactivityTimer)
    }
    inactivityTimer = setTimeout(() => {
      if (coreRef !== undefined) {
        const duration = Date.now() - sessionStartTime
        coreRef.push({
          event: 'session_end',
          category: 'auto',
          properties: {
            duration,
            pageCount,
          },
          page: typeof location !== 'undefined' ? location.pathname + location.search : '',
        })
      }
    }, INACTIVITY_TIMEOUT)
  }

  return {
    install(core: TrackerCore) {
      coreRef = core
      sessionStartTime = Date.now()
      pageCount = 1

      const entryPage = typeof location !== 'undefined' ? location.pathname + location.search : ''
      const utmSource = typeof location !== 'undefined'
        ? new URLSearchParams(location.search).get('utm_source') ?? undefined
        : undefined

      core.push({
        event: 'session_start',
        category: 'auto',
        properties: {
          entryPage,
          ...(utmSource !== undefined ? { utmSource } : {}),
        },
        page: entryPage,
      })

      activityHandler = () => {
        resetInactivityTimer()
      }

      popstateHandler = () => {
        pageCount++
      }

      window.addEventListener('mousedown', activityHandler, { passive: true })
      window.addEventListener('keydown', activityHandler, { passive: true })
      window.addEventListener('touchstart', activityHandler, { passive: true })
      window.addEventListener('scroll', activityHandler, { passive: true })
      window.addEventListener('popstate', popstateHandler)

      resetInactivityTimer()
    },

    uninstall() {
      if (inactivityTimer !== undefined) {
        clearTimeout(inactivityTimer)
        inactivityTimer = undefined
      }
      if (activityHandler !== undefined) {
        window.removeEventListener('mousedown', activityHandler)
        window.removeEventListener('keydown', activityHandler)
        window.removeEventListener('touchstart', activityHandler)
        window.removeEventListener('scroll', activityHandler)
        activityHandler = undefined
      }
      if (popstateHandler !== undefined) {
        window.removeEventListener('popstate', popstateHandler)
        popstateHandler = undefined
      }
      coreRef = undefined
    },
  }
}
