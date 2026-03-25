import process from 'node:process'

import { NestFactory } from '@nestjs/core'
import cookieParser from 'cookie-parser'
import { AppModule } from './app.module'
import { getOssServiceConfig } from './config'
import 'reflect-metadata'

async function bootstrap() {
  const config = getOssServiceConfig()

  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
  })

  app.use(cookieParser())

  app.enableCors({
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS'],
    origin: true,
  })

  await app.listen(config.port, config.host)
  process.stdout.write(`[oss-service] listening on http://${config.host}:${config.port}\n`)
}

bootstrap().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`)
  process.exit(1)
})
