import type { Request, Response } from 'express'
import { Controller, Inject, Post, Req, Res } from '@nestjs/common'
import { IngestService } from './ingest.service'

@Controller('api/v1')
export class IngestController {
  constructor(@Inject(IngestService) private readonly ingestService: IngestService) {}

  @Post('events')
  async ingestEvents(@Req() req: Request, @Res() res: Response): Promise<void> {
    const body = req.body as { events?: unknown[] } | undefined

    if (!body?.events || !Array.isArray(body.events)) {
      res.status(400).json({ error: 'INVALID_PAYLOAD', message: 'events array required' })
      return
    }

    const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim()
      ?? req.socket.remoteAddress
      ?? ''

    const count = await this.ingestService.ingest(body.events as Partial<import('../common/tracker-types').TrackEvent>[], clientIp)

    res.status(202).json({ accepted: count })
  }
}
