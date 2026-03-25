import { onBeforeUnmount, onMounted } from 'vue'

export function useMobileInputFix() {
  function handleScrollBlur() {
    const active = document.activeElement as HTMLElement | null
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
      active.blur()
    }
  }

  onMounted(() => {
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', handleScrollBlur, { passive: true })
    }
  })

  onBeforeUnmount(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', handleScrollBlur)
    }
  })
}

export function blurOnEnter(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    (event.target as HTMLElement)?.blur()
  }
}
