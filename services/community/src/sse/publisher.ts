import type { Redis } from 'ioredis'

/**
 * Publish a notification event to a user's SSE channel via Redis pub/sub
 */
export async function publishNotificationEvent(
  redis: Redis,
  userId: string | bigint,
  notification: {
    id?: string | bigint
    type: string
    title: string
    body?: string | null
    relatedPostId?: string | null
    relatedCommentId?: string | null
    metadata?: Record<string, unknown> | null
  },
) {
  const channel = `user:${String(userId)}:notifications`
  const payload = JSON.stringify({
    ...notification,
    id: notification.id != null ? String(notification.id) : undefined,
    timestamp: new Date().toISOString(),
  })

  await redis.publish(channel, payload)
}
