import process from 'node:process'

import { NestFactory } from '@nestjs/core'
import cookieParser from 'cookie-parser'
import { AppModule } from './app.module'
import { GlobalExceptionFilter } from './common/filters/http-exception.filter'
import { getChatServiceConfig } from './config'
import { RedisIoAdapter } from './gateway/redis-io.adapter'
import 'reflect-metadata'

async function bootstrap() {
  const config = getChatServiceConfig()

  const app = await NestFactory.create(AppModule)

  app.use(cookieParser())
  app.useGlobalFilters(new GlobalExceptionFilter())

  app.enableCors({
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-User-Id'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    origin: true,
  })

  // Set up Redis adapter for Socket.IO (enables multi-instance broadcasting)
  const redisAdapter = new RedisIoAdapter(app)
  await redisAdapter.connectToRedis(config.redisUrl)
  app.useWebSocketAdapter(redisAdapter)

  await app.listen(config.port, config.host)
  process.stdout.write(`[chat-service] listening on http://${config.host}:${config.port}\n`)
}

bootstrap().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`)
  process.exit(1)
})
