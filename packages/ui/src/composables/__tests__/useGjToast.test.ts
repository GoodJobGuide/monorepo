import { describe, expect, it, vi } from 'vitest'
import { useGjToast } from '../useGjToast'

describe('useGjToast', () => {
  it('show() sets message', () => {
    const { message, show } = useGjToast()
    show('hello')
    expect(message.value).toBe('hello')
  })

  it('show() accepts variant option', () => {
    const { variant, show } = useGjToast()
    show('error', { variant: 'error' })
    expect(variant.value).toBe('error')
  })

  it('defaults variant to success', () => {
    const { variant, show } = useGjToast()
    show('ok')
    expect(variant.value).toBe('success')
  })

  it('auto-clears after duration', async () => {
    vi.useFakeTimers()
    const { message, show } = useGjToast(500)
    show('temp')
    expect(message.value).toBe('temp')
    vi.advanceTimersByTime(600)
    expect(message.value).toBe('')
    vi.useRealTimers()
  })

  it('clear() immediately clears the message', () => {
    const { message, show, clear } = useGjToast()
    show('test')
    expect(message.value).toBe('test')
    clear()
    expect(message.value).toBe('')
  })

  it('show() resets timer on repeated calls', () => {
    vi.useFakeTimers()
    const { message, show } = useGjToast(1000)
    show('first')
    vi.advanceTimersByTime(800)
    show('second')
    vi.advanceTimersByTime(800)
    expect(message.value).toBe('second')
    vi.advanceTimersByTime(300)
    expect(message.value).toBe('')
    vi.useRealTimers()
  })
})
