import process from 'node:process'
import { Controller, Get } from '@nestjs/common'

@Controller()
export class HealthController {
  @Get('health')
  health() {
    return {
      service: 'analyze',
      status: 'ok',
      uptime: process.uptime(),
      version: process.env.APP_VERSION ?? 'dev',
      time: new Date().toISOString(),
    }
  }
}
