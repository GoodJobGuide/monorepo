const VISITOR_ID_KEY = 'gj-tracker-visitor-id'
const UUID_PATTERN = /[xy]/g

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  // Fallback for environments without crypto.randomUUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(UUID_PATTERN, (c) => {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

export interface Identity {
  visitorId: string
  sessionId: string
  userId?: string
}

export class IdentityManager {
  private readonly visitorId: string
  private readonly sessionId: string
  private userId: string | undefined

  constructor() {
    this.visitorId = this.loadOrCreateVisitorId()
    this.sessionId = generateUUID()
  }

  private loadOrCreateVisitorId(): string {
    try {
      const stored = localStorage.getItem(VISITOR_ID_KEY)
      if (stored) {
        return stored
      }
      const fresh = generateUUID()
      localStorage.setItem(VISITOR_ID_KEY, fresh)
      return fresh
    }
    catch {
      // localStorage unavailable (SSR, private mode, etc.)
      return generateUUID()
    }
  }

  getVisitorId(): string {
    return this.visitorId
  }

  getSessionId(): string {
    return this.sessionId
  }

  getUserId(): string | undefined {
    return this.userId
  }

  identify(userId: string): void {
    this.userId = userId
  }

  getIdentity(): Identity {
    const identity: Identity = {
      visitorId: this.visitorId,
      sessionId: this.sessionId,
    }
    if (this.userId !== undefined) {
      identity.userId = this.userId
    }
    return identity
  }
}
