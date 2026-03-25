import { describe, expect, it } from 'vitest'

import {
  assertPasswordAnonymousHash,
  createCaptchaText,
  createNumericCode,
  createOpaqueToken,
  deriveAnonymousId,
  derivePasswordAnonymousHash,
  hashToken,
} from './crypto'

describe('assertPasswordAnonymousHash', () => {
  it('should accept valid 64-char hex string', () => {
    const validHash = 'a'.repeat(64)
    expect(() => assertPasswordAnonymousHash(validHash)).not.toThrow()
  })

  it('should accept uppercase hex', () => {
    const hash = 'AABBCCDDEE0011223344556677889900AABBCCDDEE00112233445566778899FF'
    expect(hash).toHaveLength(64)
    expect(() => assertPasswordAnonymousHash(hash)).not.toThrow()
  })

  it('should reject short strings', () => {
    expect(() => assertPasswordAnonymousHash('abc123')).toThrow()
  })

  it('should reject non-hex characters', () => {
    const invalid = 'g'.repeat(64)
    expect(() => assertPasswordAnonymousHash(invalid)).toThrow()
  })

  it('should reject empty string', () => {
    expect(() => assertPasswordAnonymousHash('')).toThrow()
  })
})

describe('derivePasswordAnonymousHash', () => {
  it('should return a 64-char hex string', () => {
    const hash = derivePasswordAnonymousHash('password123', 'salt-value')
    expect(hash).toMatch(/^[a-f0-9]{64}$/)
  })

  it('should be deterministic', () => {
    const hash1 = derivePasswordAnonymousHash('pass', 'salt')
    const hash2 = derivePasswordAnonymousHash('pass', 'salt')
    expect(hash1).toBe(hash2)
  })

  it('should differ with different passwords', () => {
    const hash1 = derivePasswordAnonymousHash('pass1', 'salt')
    const hash2 = derivePasswordAnonymousHash('pass2', 'salt')
    expect(hash1).not.toBe(hash2)
  })

  it('should differ with different salts', () => {
    const hash1 = derivePasswordAnonymousHash('pass', 'salt1')
    const hash2 = derivePasswordAnonymousHash('pass', 'salt2')
    expect(hash1).not.toBe(hash2)
  })
})

describe('deriveAnonymousId', () => {
  it('should return a 16-char hex string', () => {
    const passwordHash = derivePasswordAnonymousHash('password', 'frontend-salt')
    const id = deriveAnonymousId({
      passwordAnonymousHash: passwordHash,
      userId: '42',
      userSalt: 'user-salt-uuid',
    })
    expect(id).toMatch(/^[a-f0-9]{16}$/)
  })

  it('should be deterministic', () => {
    const params = {
      passwordAnonymousHash: 'a'.repeat(64),
      userId: '1',
      userSalt: 'salt',
    }
    expect(deriveAnonymousId(params)).toBe(deriveAnonymousId(params))
  })

  it('should produce different IDs for different users', () => {
    const base = { passwordAnonymousHash: 'a'.repeat(64), userSalt: 'salt' }
    const id1 = deriveAnonymousId({ ...base, userId: '1' })
    const id2 = deriveAnonymousId({ ...base, userId: '2' })
    expect(id1).not.toBe(id2)
  })

  it('should produce different IDs for different passwords', () => {
    const base = { userId: '1', userSalt: 'salt' }
    const id1 = deriveAnonymousId({ ...base, passwordAnonymousHash: 'a'.repeat(64) })
    const id2 = deriveAnonymousId({ ...base, passwordAnonymousHash: 'b'.repeat(64) })
    expect(id1).not.toBe(id2)
  })
})

describe('hashToken', () => {
  it('should return a 64-char hex string', () => {
    expect(hashToken('some-token')).toMatch(/^[a-f0-9]{64}$/)
  })

  it('should be deterministic', () => {
    expect(hashToken('test')).toBe(hashToken('test'))
  })

  it('should produce different hashes for different inputs', () => {
    expect(hashToken('a')).not.toBe(hashToken('b'))
  })
})

describe('createOpaqueToken', () => {
  it('should start with prefix', () => {
    const token = createOpaqueToken('gj_sess')
    expect(token.startsWith('gj_sess_')).toBe(true)
  })

  it('should generate unique tokens', () => {
    const t1 = createOpaqueToken('token')
    const t2 = createOpaqueToken('token')
    expect(t1).not.toBe(t2)
  })
})

describe('createNumericCode', () => {
  it('should return digits-only string of given length', () => {
    const code = createNumericCode(6)
    expect(code).toMatch(/^\d{6}$/)
  })

  it('should support custom length', () => {
    const code = createNumericCode(4)
    expect(code).toMatch(/^\d{4}$/)
  })
})

describe('createCaptchaText', () => {
  it('should return alphanumeric string of given length', () => {
    const text = createCaptchaText(4)
    expect(text).toHaveLength(4)
    expect(text).toMatch(/^[A-Z0-9]+$/)
  })

  it('should not contain ambiguous characters (O, 0, I, 1)', () => {
    // Run multiple times to increase confidence
    for (let i = 0; i < 100; i++) {
      const text = createCaptchaText(8)
      expect(text).not.toMatch(/[OI01]/)
    }
  })
})
