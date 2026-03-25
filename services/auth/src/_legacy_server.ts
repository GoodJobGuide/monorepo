import { createServer } from 'node:http'
import process from 'node:process'
import { closeDbConnection, createDbConnection } from '@goodjob/db'

import { handleAuthRoute } from './auth/router'
import { getAuthServiceConfig } from './config'
import { applyCorsHeaders, createHttpError, writeError, writeJson } from './http'
import { createRedisClient } from './redis'

async function main() {
  const config = getAuthServiceConfig()
  if (!config.databaseUrl) {
    throw new Error('DATABASE_URL is required for @goodjob/service-auth')
  }

  const connection = createDbConnection({
    connectionString: config.databaseUrl,
  })
  const redis = createRedisClient(config.redisUrl)
  await redis.connect()

  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`)

      applyCorsHeaders({
        config,
        request,
        response,
      })

      if (request.method === 'OPTIONS') {
        response.statusCode = 204
        response.end()
        return
      }

      if (request.method === 'GET' && url.pathname === '/health') {
        writeJson(response, 200, {
          service: 'auth',
          status: 'ok',
          uptime: process.uptime(),
          version: process.env.APP_VERSION ?? 'dev',
          time: new Date().toISOString(),
        })
        return
      }

      const authHandled = await handleAuthRoute({
        config,
        db: connection.db,
        redis,
        request,
        response,
        url,
      })
      if (authHandled) {
        return
      }

      writeError(response, createHttpError(404, 'NOT_FOUND', 'Not Found'))
    }
    catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      writeError(response, createHttpError(500, 'INTERNAL_SERVER_ERROR', message))
    }
  })

  let shuttingDown = false
  const shutdown = async () => {
    if (shuttingDown) {
      return
    }
    shuttingDown = true

    server.close(async () => {
      await Promise.allSettled([
        closeDbConnection(connection),
        redis.quit(),
      ])
      process.exit(0)
    })
  }

  process.on('SIGINT', () => {
    void shutdown()
  })
  process.on('SIGTERM', () => {
    void shutdown()
  })

  server.listen(config.port, config.host, () => {
    process.stdout.write(`[auth-service] listening on http://${config.host}:${config.port}\n`)
  })
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`)
  process.exit(1)
})
