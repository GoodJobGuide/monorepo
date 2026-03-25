import process from 'node:process'
import { Queue } from 'bullmq'
import { logger } from '../logger'

const AI_REDIS_URL = process.env.AI_REDIS_URL ?? 'redis://127.0.0.1:6380'

let summaryQueue: Queue | null = null

function getSummaryQueue(): Queue {
  if (!summaryQueue) {
    const parsed = new URL(AI_REDIS_URL)
    summaryQueue = new Queue('ai-queue-post-summary', {
      connection: {
        host: parsed.hostname,
        port: Number(parsed.port) || 6379,
        password: parsed.password || undefined,
        maxRetriesPerRequest: null,
      },
    })
    summaryQueue.on('error', (err) => {
      logger.error({ msg: 'AI summary queue error', error: err.message })
    })
  }
  return summaryQueue
}

export async function enqueuePostSummary(postId: string, boardId: string): Promise<void> {
  const queue = getSummaryQueue()
  await queue.add('generate', { postId, boardId }, {
    removeOnComplete: 100,
    removeOnFail: 50,
  })
}

export async function closeSummaryQueue(): Promise<void> {
  if (summaryQueue) {
    await summaryQueue.close()
    summaryQueue = null
  }
}

process.on('SIGTERM', () => {
  void closeSummaryQueue()
})
process.on('SIGINT', () => {
  void closeSummaryQueue()
})
