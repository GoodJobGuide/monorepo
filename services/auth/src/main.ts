import process from 'node:process'

import { NestFactory } from '@nestjs/core'
import cookieParser from 'cookie-parser'
import { AppModule } from './app.module'
import { GlobalExceptionFilter } from './common/filters/http-exception.filter'
import { getAuthServiceConfig } from './config'
import 'reflect-metadata'

async function bootstrap() {
  const config = getAuthServiceConfig()
  const app = await NestFactory.create(AppModule)

  app.use(cookieParser())
  app.setGlobalPrefix('api/v1', { exclude: ['health'] })
  app.useGlobalFilters(new GlobalExceptionFilter())

  app.enableCors({
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    origin: true,
  })

  await app.listen(config.port, config.host)
  process.stdout.write(`[auth-service] listening on http://${config.host}:${config.port}\n`)
}

bootstrap().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`)
  process.exit(1)
})
