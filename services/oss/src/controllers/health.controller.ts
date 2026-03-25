import type { Response } from 'express'
import { Controller, Get, Res } from '@nestjs/common'

@Controller()
export class HealthController {
  @Get('health')
  health(@Res() res: Response) {
    res.status(200).json({ status: 'ok', service: 'oss' })
  }
}
