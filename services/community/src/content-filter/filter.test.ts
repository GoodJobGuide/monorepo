import { describe, expect, it } from 'vitest'
import { SensitiveWordFilter } from './filter'

describe('sensitiveWordFilter', () => {
  const words = [
    { word: '敏感词', category: 'test' },
    { word: '违禁品', category: 'weapons' },
    { word: 'badword', category: 'other' },
    { word: '色情', category: 'pornography' },
  ]

  const filter = new SensitiveWordFilter(words)

  it('should not match clean text', () => {
    const result = filter.scan('这是一段正常的文本内容')
    expect(result.matched).toBe(false)
    expect(result.matches).toHaveLength(0)
  })

  it('should match a single sensitive word', () => {
    const result = filter.scan('这里有一个敏感词出现了')
    expect(result.matched).toBe(true)
    expect(result.matches).toHaveLength(1)
    expect(result.matches[0]!.word).toBe('敏感词')
    expect(result.matches[0]!.category).toBe('test')
  })

  it('should match multiple words across categories', () => {
    const result = filter.scan('发现敏感词和违禁品')
    expect(result.matched).toBe(true)
    expect(result.matches).toHaveLength(2)
    expect(result.categories).toContain('test')
    expect(result.categories).toContain('weapons')
  })

  it('should match case-insensitively for English', () => {
    const result = filter.scan('this contains BADWORD here')
    expect(result.matched).toBe(true)
    expect(result.matches[0]!.word).toBe('badword')
  })

  it('should match fullwidth characters', () => {
    const result = filter.scan('\uFF42\uFF41\uFF44\uFF57\uFF4F\uFF52\uFF44 test')
    expect(result.matched).toBe(true)
  })

  it('should handle empty text', () => {
    const result = filter.scan('')
    expect(result.matched).toBe(false)
  })

  it('should handle empty word list', () => {
    const emptyFilter = new SensitiveWordFilter([])
    const result = emptyFilter.scan('any text here')
    expect(result.matched).toBe(false)
  })

  it('should handle overlapping words', () => {
    const overlapFilter = new SensitiveWordFilter([
      { word: 'abc', category: 'test' },
      { word: 'bcd', category: 'test' },
    ])
    const result = overlapFilter.scan('xabcdy')
    expect(result.matched).toBe(true)
    expect(result.matches.length).toBeGreaterThanOrEqual(2)
  })

  it('should be fast for large texts', () => {
    const largeFilter = new SensitiveWordFilter(
      Array.from({ length: 10000 }, (_, i) => ({
        word: `word${i}`,
        category: 'test',
      })),
    )
    const largeText = `${'a'.repeat(50000)}word5000${'b'.repeat(50000)}`
    const start = performance.now()
    const result = largeFilter.scan(largeText)
    const elapsed = performance.now() - start
    expect(result.matched).toBe(true)
    expect(elapsed).toBeLessThan(100) // Should be well under 100ms
  })
})
