import type { Redis } from 'ioredis'
import type { ChatServiceConfig } from '../config'
import { Inject, Injectable } from '@nestjs/common'
import { CHAT_CONFIG, REDIS_CLIENT } from '../common/constants'

const COOKIE_PATTERN_CACHE = new Map<string, RegExp>()

function getCookiePattern(cookieName: string) {
  let pattern = COOKIE_PATTERN_CACHE.get(cookieName)
  if (!pattern) {
    pattern = new RegExp(`(?:^|;\\s*)${cookieName}=([^;]*)`)
    COOKIE_PATTERN_CACHE.set(cookieName, pattern)
  }
  return pattern
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(CHAT_CONFIG) private readonly config: ChatServiceConfig,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  async validateSession(sessionId: string): Promise<{ userId: bigint } | null> {
    if (!sessionId)
      return null

    const sessionData = await this.redis.get(`v1:auth:session:${sessionId}`)
    if (!sessionData)
      return null

    try {
      const parsed = JSON.parse(sessionData) as Record<string, unknown>

      // Check expiry
      const expiresAt = typeof parsed.expiresAt === 'string' ? parsed.expiresAt : null
      if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
        return null
      }

      // Support both { userId } and { user: { id } } formats
      const userObj = parsed.user as Record<string, unknown> | undefined
      const rawUserId = (typeof parsed.userId === 'string' ? parsed.userId : null)
        ?? (typeof userObj?.id === 'string' ? userObj.id : null)

      if (!rawUserId)
        return null
      return { userId: BigInt(rawUserId) }
    }
    catch {
      return null
    }
  }

  parseCookieSessionId(cookieHeader: string | undefined): string | null {
    if (!cookieHeader)
      return null
    const pattern = getCookiePattern(this.config.authCookieName)
    const match = pattern.exec(cookieHeader)
    return match?.[1] ?? null
  }
}
