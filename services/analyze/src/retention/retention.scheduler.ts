import type { Pool } from 'pg'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { DATABASE_POOL } from '../common/constants'

@Injectable()
export class RetentionScheduler {
  private readonly logger = new Logger(RetentionScheduler.name)

  constructor(
    @Inject(DATABASE_POOL) private readonly pool: Pool,
  ) {}

  // 每天凌晨 3:00 清理过期数据
  @Cron('0 3 * * *')
  async handleRetention(): Promise<void> {
    const client = await this.pool.connect()
    try {
      // 高频事件（auto）保留 30 天
      const autoResult = await client.query(
        `DELETE FROM v1_analytics_events WHERE category = 'auto' AND server_ts < NOW() - INTERVAL '30 days'`,
      )
      this.logger.log(`Cleaned ${autoResult.rowCount ?? 0} auto events (>30 days)`)

      // 低频事件保留 180 天
      const otherResult = await client.query(
        `DELETE FROM v1_analytics_events WHERE category != 'auto' AND server_ts < NOW() - INTERVAL '180 days'`,
      )
      this.logger.log(`Cleaned ${otherResult.rowCount ?? 0} other events (>180 days)`)
    }
    catch (err) {
      this.logger.error('Retention cleanup failed', err instanceof Error ? err.stack : String(err))
    }
    finally {
      client.release()
    }
  }
}
