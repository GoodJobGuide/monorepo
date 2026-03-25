import type { Pool } from 'pg'
import type { TrackEvent } from '../common/tracker-types'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { DATABASE_POOL } from '../common/constants'
import { parseUserAgent, resolveCountry } from './enricher'
import { validateEventBatch } from './validators'

@Injectable()
export class IngestService {
  private readonly logger = new Logger(IngestService.name)

  constructor(
    @Inject(DATABASE_POOL) private readonly pool: Pool,
  ) {}

  async ingest(events: Partial<TrackEvent>[], clientIp?: string): Promise<number> {
    const validEvents = validateEventBatch(events)
    if (validEvents.length === 0)
      return 0

    const country = clientIp ? resolveCountry(clientIp) : ''

    const client = await this.pool.connect()
    try {
      const values: unknown[] = []
      const placeholders: string[] = []

      let paramIndex = 1
      for (const evt of validEvents) {
        const ua = parseUserAgent(evt.userAgent ?? '')
        placeholders.push(
          `($${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++})`,
        )
        values.push(
          evt.visitorId ?? '',
          evt.userId ?? null,
          evt.sessionId ?? '',
          evt.event,
          evt.category,
          JSON.stringify(evt.properties ?? {}),
          evt.page,
          evt.referrer ?? '',
          country || '',
          ua.deviceType,
          ua.browser,
          ua.os,
          evt.screen ?? '',
          evt.locale ?? '',
          evt.app ?? '',
          typeof evt.timestamp === 'number' ? new Date(evt.timestamp).toISOString() : new Date().toISOString(),
        )
      }

      const sql = `INSERT INTO v1_analytics_events
        (visitor_id, user_id, session_id, event, category, properties, page, referrer, country, device_type, browser, os, screen, locale, app, client_ts)
        VALUES ${placeholders.join(', ')}`

      await client.query(sql, values)
      return validEvents.length
    }
    catch (err) {
      this.logger.error('Failed to ingest events', err instanceof Error ? err.stack : String(err))
      return 0
    }
    finally {
      client.release()
    }
  }
}
