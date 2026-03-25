import { ref } from 'vue'

export function useMention() {
  const isActive = ref(false)
  const query = ref('')
  const position = ref({ top: 0, left: 0 })

  // Track the start offset of the current @ trigger in the text
  let triggerOffset = -1

  /**
   * Called on each input event with the current plain text and cursor position.
   * Detects if the cursor is inside an @mention trigger.
   */
  function onInput(text: string, cursorPosition: number): void {
    // Walk backwards from cursor to find '@' not preceded by a non-space character
    let atIndex = -1
    for (let i = cursorPosition - 1; i >= 0; i--) {
      const char = text[i]
      if (char === '@') {
        // Valid trigger: either at start or preceded by space/newline
        const prev = text[i - 1]
        if (i === 0 || prev === ' ' || prev === '\n') {
          atIndex = i
        }
        break
      }
      // Stop scanning if we hit a space — no trigger found
      if (char === ' ' || char === '\n') {
        break
      }
    }

    if (atIndex >= 0) {
      const q = text.slice(atIndex + 1, cursorPosition)
      // Only activate if query doesn't contain spaces
      if (!q.includes(' ') && !q.includes('\n')) {
        isActive.value = true
        query.value = q
        triggerOffset = atIndex
        return
      }
    }

    isActive.value = false
    query.value = ''
    triggerOffset = -1
  }

  /**
   * Replace the @query segment with @name (trailing space).
   * Returns the updated full text.
   */
  function insertMention(text: string, name: string): string {
    if (triggerOffset < 0)
      return text

    // Find cursor end of current query
    const before = text.slice(0, triggerOffset)
    // Find end of the @query segment (up to next space or end)
    let endOffset = triggerOffset + 1 + query.value.length
    // Ensure we don't overshoot
    if (endOffset > text.length)
      endOffset = text.length

    const after = text.slice(endOffset)
    const replacement = `@${name} `

    reset()
    return `${before}${replacement}${after}`
  }

  function reset(): void {
    isActive.value = false
    query.value = ''
    triggerOffset = -1
    position.value = { top: 0, left: 0 }
  }

  /**
   * Update popup position based on a DOM element (the contenteditable).
   * Should be called after onInput when isActive becomes true.
   */
  function updatePosition(el: HTMLElement): void {
    const rect = el.getBoundingClientRect()
    // Place popup above the input element
    position.value = {
      top: rect.top,
      left: rect.left,
    }
  }

  return { isActive, query, position, onInput, insertMention, reset, updatePosition }
}
