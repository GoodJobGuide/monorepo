import type { OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { Worker } from 'bullmq'
import { getAiServiceConfig } from '../config'
import { SummaryService } from '../summary/summary.service'

@Injectable()
export class QueueConsumer implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QueueConsumer.name)
  private summaryWorker: Worker | null = null

  constructor(
    @Inject(SummaryService) private readonly summaryService: SummaryService,
  ) {}

  private getRedisConnection() {
    const parsed = new URL(getAiServiceConfig().redisUrl)
    return {
      host: parsed.hostname,
      port: Number(parsed.port) || 6379,
      password: parsed.password || undefined,
      maxRetriesPerRequest: null,
    }
  }

  onModuleInit() {
    // Queue 1: Post summary generation
    this.summaryWorker = new Worker(
      'ai-queue-post-summary',
      async (job) => {
        const { postId } = job.data as { postId: string }
        this.logger.log(`Processing post summary: ${postId}`)
        await this.summaryService.generateAndSave(postId)
      },
      { connection: this.getRedisConnection(), concurrency: 5 },
    )
    this.summaryWorker.on('failed', (job, err) => {
      this.logger.error(`Post summary job failed: ${job?.id} - ${err.message}`)
    })

    // TODO: Add aggregation and deep-analysis queue workers when
    // AggregationService and DeepAnalysisService can be injected into QueueModule.
    // Aggregation is primarily cron-driven (see AggregationScheduler).
    // Deep analysis is primarily user-triggered via SSE API (see DeepAnalysisRouter).

    this.logger.log('Queue consumers initialized: post-summary')
  }

  async onModuleDestroy(): Promise<void> {
    const closers = [
      this.summaryWorker?.close(),
    ].filter(Boolean)
    await Promise.all(closers)
  }
}
