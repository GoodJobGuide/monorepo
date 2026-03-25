import type { App as VueApp } from 'vue'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import './styles/chat-theme.css'
import './styles/animations.css'
import 'virtual:uno.css'

// Define gj-chat custom element
// Since Vue's defineCustomElement has limitations with Pinia/provide,
// use a wrapper approach: create a custom element that internally mounts a Vue app

const RE_LAST_PATH_SEGMENT = /\/[^/]*$/

class GjChatElement extends HTMLElement {
  private _app: VueApp | null = null
  private _mountPoint: HTMLDivElement | null = null
  private _shadow: ShadowRoot | null = null

  static get observedAttributes() {
    return ['circle-slug', 'gateway-url', 'chat-url', 'theme', 'locale']
  }

  connectedCallback() {
    // Create shadow DOM (only once)
    if (!this._shadow) {
      this._shadow = this.attachShadow({ mode: 'open' })
    }

    this._mountApp()
  }

  disconnectedCallback() {
    this._app?.unmount()
    this._app = null
    this._mountPoint = null
  }

  attributeChangedCallback(_name: string, oldVal: string | null, newVal: string | null) {
    if (oldVal !== newVal && this._app && this._shadow) {
      this._app.unmount()
      this._app = null
      this._mountPoint = null
      // Clear shadow content and re-mount
      this._shadow.innerHTML = ''
      this._mountApp()
    }
  }

  private _mountApp() {
    const shadow = this._shadow!

    // Inject CSS into shadow root
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    const scriptEl = document.querySelector('script[src*="gj-chat"]') as HTMLScriptElement | null
    const rawSrc = scriptEl?.src?.split('?')[0] ?? ''
    const base = rawSrc ? rawSrc.replace(RE_LAST_PATH_SEGMENT, '') : '/js'
    const version = scriptEl?.src?.split('?')[1] ?? ''
    link.href = `${base}/gj-chat.css${version ? `?${version}` : ''}`
    shadow.appendChild(link)

    // Mount point
    this._mountPoint = document.createElement('div')
    this._mountPoint.style.width = '100%'
    this._mountPoint.style.height = '100%'
    shadow.appendChild(this._mountPoint)

    const mountVue = () => {
      if (!this._mountPoint)
        return
      this._app = createApp(App, {
        circleSlug: this.getAttribute('circle-slug') ?? '',
        gatewayUrl: this.getAttribute('gateway-url') ?? '',
        chatUrl: this.getAttribute('chat-url') ?? '',
        theme: this.getAttribute('theme') ?? 'light',
        locale: this.getAttribute('locale') ?? 'zh-CN',
      })
      this._app.use(createPinia())
      this._app.mount(this._mountPoint)
    }

    // Wait for CSS to load before mounting to prevent FOUC
    if (link.sheet) {
      mountVue()
    }
    else {
      link.onload = mountVue
      link.onerror = mountVue // mount anyway on error
    }
  }
}

// Register
if (!customElements.get('gj-chat')) {
  customElements.define('gj-chat', GjChatElement)
}

export { GjChatElement }
