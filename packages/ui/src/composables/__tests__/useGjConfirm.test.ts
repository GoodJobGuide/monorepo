import { describe, expect, it } from 'vitest'
import { useGjConfirm } from '../useGjConfirm'

describe('useGjConfirm', () => {
  it('returns confirm function', () => {
    const { confirm } = useGjConfirm()
    expect(typeof confirm).toBe('function')
  })

  it('confirm returns a promise', () => {
    const { confirm } = useGjConfirm()
    const result = confirm({ title: 'Test', message: 'Are you sure?' })
    expect(result).toBeInstanceOf(Promise)
  })

  it('exposes reactive state', () => {
    const { visible, options } = useGjConfirm()
    expect(visible.value).toBe(false)
    expect(options.value).toBe(null)
  })

  it('sets visible and options when confirm called', () => {
    const { confirm, visible, options } = useGjConfirm()
    confirm({ title: 'Delete', message: 'Sure?', variant: 'danger' })
    expect(visible.value).toBe(true)
    expect(options.value?.title).toBe('Delete')
    expect(options.value?.variant).toBe('danger')
  })

  it('handleConfirm resolves true and hides', async () => {
    const { confirm, handleConfirm, visible } = useGjConfirm()
    const promise = confirm({ title: 'Test', message: 'ok?' })
    handleConfirm()
    expect(await promise).toBe(true)
    expect(visible.value).toBe(false)
  })

  it('handleCancel resolves false and hides', async () => {
    const { confirm, handleCancel, visible } = useGjConfirm()
    const promise = confirm({ title: 'Test', message: 'ok?' })
    handleCancel()
    expect(await promise).toBe(false)
    expect(visible.value).toBe(false)
  })
})
