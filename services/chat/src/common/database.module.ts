import { createDbConnection, enableSlowQueryMonitoring } from '@goodjob/db'
import { Global, Module } from '@nestjs/common'
import { getChatServiceConfig } from '../config'
import { DATABASE_CLIENT } from './constants'

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_CLIENT,
      useFactory: async () => {
        const config = getChatServiceConfig()
        if (!config.databaseUrl) {
          throw new Error('DATABASE_URL is required for @goodjob/service-chat')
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
