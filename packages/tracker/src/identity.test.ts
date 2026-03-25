import { beforeEach, describe, expect, it, vi } from 'vitest'
import { IdentityManager } from './identity'

// Map-based localStorage mock
function createLocalStorageMock() {
  const store = new Map<string, string>()
  return {
    getItem: vi.fn((key: string) => store.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => { store.set(key, value) }),
    removeItem: vi.fn((key: string) => { store.delete(key) }),
    clear: vi.fn(() => { store.clear() }),
  }
}

describe('identityManager', () => {
  let localStorageMock: ReturnType<typeof createLocalStorageMock>

  beforeEach(() => {
    localStorageMock = createLocalStorageMock()
    vi.stubGlobal('localStorage', localStorageMock)
  })

  it('should generate visitorId on first access (UUID format)', () => {
    const manager = new IdentityManager()
    const visitorId = manager.getVisitorId()
    expect(visitorId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    )
  })

  it('should persist visitorId to localStorage key gj-tracker-visitor-id', () => {
    const manager = new IdentityManager()
    const visitorId = manager.getVisitorId()
    expect(localStorageMock.setItem).toHaveBeenCalledWith('gj-tracker-visitor-id', visitorId)
  })

  it('should reuse visitorId from storage', () => {
    const existingId = 'aaaabbbb-cccc-dddd-eeee-ffffffffffff'
    localStorageMock.getItem.mockReturnValue(existingId)

    const manager = new IdentityManager()
    expect(manager.getVisitorId()).toBe(existingId)
    expect(localStorageMock.setItem).not.toHaveBeenCalled()
  })

  it('should generate new sessionId each instance', () => {
    const manager1 = new IdentityManager()
    const manager2 = new IdentityManager()
    expect(manager1.getSessionId()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    )
    expect(manager2.getSessionId()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    )
    expect(manager1.getSessionId()).not.toBe(manager2.getSessionId())
  })

  it('should track userId after identify()', () => {
    const manager = new IdentityManager()
    expect(manager.getUserId()).toBeUndefined()
    manager.identify('user-123')
    expect(manager.getUserId()).toBe('user-123')
  })

  it('should return identity snapshot via getIdentity()', () => {
    const manager = new IdentityManager()
    manager.identify('user-456')
    const identity = manager.getIdentity()
    expect(identity).toEqual({
      visitorId: manager.getVisitorId(),
      sessionId: manager.getSessionId(),
      userId: 'user-456',
    })
  })

  it('should return identity without userId when not identified', () => {
    const manager = new IdentityManager()
    const identity = manager.getIdentity()
    expect(identity.userId).toBeUndefined()
    expect(identity.visitorId).toBeTruthy()
    expect(identity.sessionId).toBeTruthy()
  })
})
