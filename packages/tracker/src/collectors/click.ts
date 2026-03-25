import type { TrackerCore } from '../core'
import type { Collector } from './index'

const TRACKABLE_SELECTOR = 'a, button, [role="button"], [data-track]'

export function createClickCollector(): Collector {
  let clickHandler: ((e: MouseEvent) => void) | undefined

  function findTrackableTarget(target: EventTarget | null): HTMLElement | null {
    if (!(target instanceof Element))
      return null
    return target.closest(TRACKABLE_SELECTOR) as HTMLElement | null
  }

  return {
    install(core: TrackerCore) {
      clickHandler = (e: MouseEvent) => {
        const el = findTrackableTarget(e.target)
        if (el === null)
          return

        const tag = el.tagName.toLowerCase()
        const rawText = el.textContent?.trim() ?? ''
        const text = rawText.length > 100 ? rawText.slice(0, 100) : rawText
        const href = el instanceof HTMLAnchorElement ? el.href : undefined
        const trackId = el.dataset.track

        core.push({
          event: 'click',
          category: 'interaction',
          properties: {
            tag,
            text,
            ...(href !== undefined ? { href } : {}),
            ...(trackId !== undefined ? { trackId } : {}),
          },
          page: typeof location !== 'undefined' ? location.pathname + location.search : '',
        })
      }

      document.addEventListener('click', clickHandler, { capture: true, passive: true })
    },

    uninstall() {
      if (clickHandler !== undefined) {
        document.removeEventListener('click', clickHandler, { capture: true })
        clickHandler = undefined
      }
    },
  }
}
