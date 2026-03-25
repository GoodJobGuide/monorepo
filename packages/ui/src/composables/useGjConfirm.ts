import { readonly, ref } from 'vue'

export interface ConfirmOptions {
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  variant?: 'default' | 'danger'
}

export function useGjConfirm() {
  const visible = ref(false)
  const options = ref<ConfirmOptions | null>(null)
  let resolveFn: ((value: boolean) => void) | null = null

  function confirm(opts: ConfirmOptions): Promise<boolean> {
    options.value = opts
    visible.value = true
    return new Promise((resolve) => {
      resolveFn = resolve
    })
  }

  function handleConfirm() {
    visible.value = false
    resolveFn?.(true)
    resolveFn = null
  }

  function handleCancel() {
    visible.value = false
    resolveFn?.(false)
    resolveFn = null
  }

  return { confirm, visible: readonly(visible), options: readonly(options), handleConfirm, handleCancel }
}
