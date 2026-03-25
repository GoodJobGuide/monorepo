import { readonly, ref } from 'vue'

export type ToastVariant = 'success' | 'error' | 'warning'

export interface ToastOptions {
  variant?: ToastVariant
}

export function useGjToast(duration = 2000) {
  const message = ref('')
  const variant = ref<ToastVariant>('success')
  let timer: ReturnType<typeof setTimeout> | null = null

  function show(text: string, options?: ToastOptions) {
    message.value = text
    variant.value = options?.variant ?? 'success'
    if (timer)
      clearTimeout(timer)
    timer = setTimeout(() => {
      message.value = ''
    }, duration)
  }

  function clear() {
    if (timer)
      clearTimeout(timer)
    message.value = ''
  }

  return { message: readonly(message), variant: readonly(variant), show, clear }
}
