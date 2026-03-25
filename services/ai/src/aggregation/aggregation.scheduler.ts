import type { DatabaseClient } from '@goodjob/db'
import { schema } from '@goodjob/db'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { eq, lt } from 'drizzle-orm'
import { DATABASE_CLIENT } from '../common/constants'
import { AggregationService } from './aggregation.service'

@Injectable()
export class AggregationScheduler {
  private readonly logger = new Logger(AggregationScheduler.name)

  constructor(
    @Inject(DATABASE_CLIENT) private readonly db: DatabaseClient,
    @Inject(AggregationService) private readonly aggregationService: AggregationService,
  ) {}

  /** 每天凌晨 02:00 生成每日聚合 */
  @Cron('0 2 * * *')
  async generateDailyAggregations() {
    this.logger.log('开始每日板块聚合任务')
    const boards = await this.getActiveBoards()
    const { periodStart, periodEnd } = this.aggregationService.computePeriodRange('daily')

    for (const board of boards) {
      try {
        await this.aggregationService.generateAggregation(board.id, 'daily', periodStart, periodEnd)
        this.logger.log(`板块 ${board.id} 每日聚合完成`)
      }
      catch (error) {
        this.logger.error(`板块 ${board.id} 每日聚合失败: ${error instanceof Error ? error.message : String(error)}`)
      }
    }

    this.logger.log(`每日板块聚合任务完成，共处理 ${boards.length} 个板块`)
  }

  /** 每周一凌晨 03:00 生成每周聚合 */
  @Cron('0 3 * * 1')
  async generateWeeklyAggregations() {
    this.logger.log('开始每周板块聚合任务')
    const boards = await this.getActiveBoards()
    const { periodStart, periodEnd } = this.aggregationService.computePeriodRange('weekly')

    for (const board of boards) {
      try {
        await this.aggregationService.generateAggregation(board.id, 'weekly', periodStart, periodEnd)
        this.logger.log(`板块 ${board.id} 每周聚合完成`)
      }
      catch (error) {
        this.logger.error(`板块 ${board.id} 每周聚合失败: ${error instanceof Error ? error.message : String(error)}`)
      }
    }

    this.logger.log(`每周板块聚合任务完成，共处理 ${boards.length} 个板块`)
  }

  /** 每 6 小时刷新一次滚动聚合 */
  @Cron('0 */6 * * *')
  async refreshRollingAggregations() {
    this.logger.log('开始滚动板块聚合刷新任务')
    const boards = await this.getActiveBoards()
    const { periodStart, periodEnd } = this.aggregationService.computePeriodRange('rolling', 7)

    for (const board of boards) {
      try {
        await this.aggregationService.generateAggregation(board.id, 'rolling', periodStart, periodEnd)
        this.logger.log(`板块 ${board.id} 滚动聚合完成`)
      }
      catch (error) {
        this.logger.error(`板块 ${board.id} 滚动聚合失败: ${error instanceof Error ? error.message : String(error)}`)
      }
    }

    this.logger.log(`滚动板块聚合刷新任务完成，共处理 ${boards.length} 个板块`)
  }

  /** 每日 04:00 清理过期数据 */
  @Cron('0 4 * * *')
  async cleanupExpiredData() {
    this.logger.log('开始清理过期 AI 数据')
    const now = new Date()
    const deepAnalysisCutoff = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
    const usageLogCutoff = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000)

    try {
      const deepResult = await this.db.delete(schema.v1AiDeepAnalyses)
        .where(lt(schema.v1AiDeepAnalyses.createdAt, deepAnalysisCutoff))
      this.logger.log(`清理 ${deepResult.rowCount ?? 0} 条过期深度分析记录（90天前）`)

      const usageResult = await this.db.delete(schema.v1AiUsageLogs)
        .where(lt(schema.v1AiUsageLogs.createdAt, usageLogCutoff))
      this.logger.log(`清理 ${usageResult.rowCount ?? 0} 条过期使用日志（180天前）`)
    }
    catch (error) {
      this.logger.error(`过期数据清理失败: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  private async getActiveBoards() {
    return this.db.select({ id: schema.v1Boards.id })
      .from(schema.v1Boards)
      .where(eq(schema.v1Boards.status, 'active'))
  }
}
