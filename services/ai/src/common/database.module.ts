import { createDbConnection, enableSlowQueryMonitoring } from '@goodjob/db'
import { Global, Module } from '@nestjs/common'
import { getAiServiceConfig } from '../config'
import { DATABASE_CLIENT } from './constants'

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_CLIENT,
      useFactory: async () => {
        const config = getAiServiceConfig()
        if (!config.databaseUrl) {
          throw new Error('DATABASE_URL is required for @goodjob/service-ai')
        }
        const connection = createDbConnection({ connectionString: config.databaseUrl })
        await enableSlowQueryMonitoring(connection)
        return connection.db
      },
    },
  ],
  exports: [DATABASE_CLIENT],
})
export class DatabaseModule {}
