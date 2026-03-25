import { Global, Logger, Module } from '@nestjs/common'
import { DATABASE_POOL } from '../common/constants'
import { getAnalyzeServiceConfig } from '../config'
import { runMigrations } from './migrations'
import { createPool } from './pool'

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_POOL,
      useFactory: async () => {
        const config = getAnalyzeServiceConfig()
        if (!config.databaseUrl) {
          throw new Error('DATABASE_URL is required for @goodjob/service-analyze')
        }
        const pool = createPool(config.databaseUrl)
        const logger = new Logger('DatabaseModule')
        try {
          await runMigrations(pool)
          logger.log('Migrations completed')
        }
        catch (err) {
          logger.error('Migration failed', err instanceof Error ? err.stack : String(err))
          throw err
        }
        return pool
      },
    },
  ],
  exports: [DATABASE_POOL],
})
export class DatabaseModule {}
