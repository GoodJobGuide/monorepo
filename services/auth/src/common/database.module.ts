import { createDbConnection } from '@goodjob/db'
import { Global, Module } from '@nestjs/common'
import { getAuthServiceConfig } from '../config'
import { DATABASE_CLIENT } from './constants'

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_CLIENT,
      useFactory: () => {
        const config = getAuthServiceConfig()
        if (!config.databaseUrl) {
          throw new Error('DATABASE_URL is required for @goodjob/service-auth')
        }
        const connection = createDbConnection({ connectionString: config.databaseUrl })
        return connection.db
      },
    },
  ],
  exports: [DATABASE_CLIENT],
})
export class DatabaseModule {}
