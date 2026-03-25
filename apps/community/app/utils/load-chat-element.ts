let loadState: 'idle' | 'loading' | 'loaded' | 'error' = 'idle'
const CHAT_VERSION = '14'

export function loadChatElement(): Promise<void> {
  if (loadState === 'loaded' || customElements.get('gj-chat')) {
    loadState = 'loaded'
    return Promise.resolve()
  }

  if (loadState === 'loading') {
    return new Promise((resolve, reject) => {
      const check = setInterval(() => {
        if (loadState === 'loaded') {
          clearInterval(check)
          resolve()
        }
        else if (loadState === 'error') {
          clearInterval(check)
          reject(new Error('Failed to load gj-chat element'))
        }
      }, 100)
    })
  }

  loadState = 'loading'

  // CSS is injected into Shadow DOM by ce.ts — do NOT load into document.head
  // because gj-chat.css contains UnoCSS utilities (.hidden, .block, .flex, etc.)
  // that override Tailwind responsive variants and break the page layout.

  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `/js/gj-chat.js?v=${CHAT_VERSION}`
    script.type = 'module'
    script.onload = () => {
      loadState = 'loaded'
      resolve()
    }
    script.onerror = () => {
      loadState = 'error'
      reject(new Error('Failed to load gj-chat script'))
    }
    document.head.appendChild(script)
  })
}
