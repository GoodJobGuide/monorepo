import { Inject, Injectable, Logger } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { AggregationService } from './aggregation.service'

@Injectable()
export class AggregationScheduler {
  private readonly logger = new Logger(AggregationScheduler.name)

  constructor(@Inject(AggregationService) private readonly aggregationService: AggregationService) {}

  // 每天凌晨 2:00 聚合前一天数据
  @Cron('0 2 * * *')
  async handleDailyAggregation(): Promise<void> {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const dateStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`

    this.logger.log(`Starting daily aggregation for ${dateStr}`)
    await this.aggregationService.aggregateDay(dateStr)
    this.logger.log(`Daily aggregation complete for ${dateStr}`)
  }
}
