import process from 'node:process'

import { NestFactory } from '@nestjs/core'
import cookieParser from 'cookie-parser'
import { AppModule } from './app.module'
import { getGatewayServiceConfig } from './config'
import { GatewayExceptionFilter } from './filters/gateway-exception.filter'
import 'reflect-metadata'

async function bootstrap() {
  const config = getGatewayServiceConfig()

  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
  })

  app.use(cookieParser())
  app.useGlobalFilters(new GatewayExceptionFilter())

  await app.listen(config.port, config.host)
  process.stdout.write(`[gateway-service] listening on http://${config.host}:${config.port}\n`)
}

bootstrap().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`)
  process.exit(1)
})
