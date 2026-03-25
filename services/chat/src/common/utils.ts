export function serializeBigInts(obj: unknown): unknown {
  if (obj === null || obj === undefined) {
    return obj
  }
  if (typeof obj === 'bigint') {
    return String(obj)
  }
  if (obj instanceof Date) {
    return obj.toISOString()
  }
  if (Array.isArray(obj)) {
    return obj.map(serializeBigInts)
  }
  if (typeof obj === 'object') {
    const result: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      result[key] = serializeBigInts(value)
    }
    return result
  }
  return obj
}

/**
 * Strip real user info from anonymous messages before sending to clients.
 * Prevents leaking userId, username, nickname, avatarUrl for anonymous identities.
 */
export function sanitizeMessage(msg: Record<string, unknown>): Record<string, unknown> {
  if (msg.identityMode !== 'anonymous')
    return msg
  return {
    ...msg,
    userId: null,
    username: null,
    nickname: null,
    avatarUrl: null,
  }
}

export function sanitizeMessages(msgs: unknown[]): unknown[] {
  return msgs.map(m => sanitizeMessage(m as Record<string, unknown>))
}
