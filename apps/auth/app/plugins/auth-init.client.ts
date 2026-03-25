import { useTheme } from '../composables/useTheme'
import { useAuthCenterStore } from '../stores/auth-center'

export default defineNuxtPlugin(async () => {
  // 尽早初始化主题，避免页面闪烁和刷新后主题丢失
  const { initTheme } = useTheme()
  initTheme()

  const auth = useAuthCenterStore()
  try {
    await Promise.race([
      auth.ensureLoaded(),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('auth init timeout')), 5000)),
    ])
  }
  catch {
    // 认证中心初始化失败或超时时标记 ready，避免后续 ensureLoaded() 再次
    // 等待可能永远挂起的 initPromise。页面先渲染，后续由具体交互提示用户。
    auth.ready = true
  }
})
