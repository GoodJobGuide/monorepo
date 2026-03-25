import { describe, expect, it } from 'vitest'
import { parseUserAgent } from './enricher'

describe('parseUserAgent', () => {
  it('should parse Chrome on macOS', () => {
    const result = parseUserAgent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    )
    expect(result.browser).toBe('Chrome')
    expect(result.os).toBe('macOS')
    expect(result.deviceType).toBe('desktop')
  })

  it('should parse Safari on iPhone', () => {
    const result = parseUserAgent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    )
    expect(result.browser).toBe('Mobile Safari')
    expect(result.os).toBe('iOS')
    expect(result.deviceType).toBe('mobile')
  })

  it('should handle empty UA string', () => {
    const result = parseUserAgent('')
    expect(result.browser).toBe('')
    expect(result.os).toBe('')
    expect(result.deviceType).toBe('desktop')
  })
})
