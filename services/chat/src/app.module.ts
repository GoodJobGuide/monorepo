import { Module } from '@nestjs/common'
import { AuthModule } from './auth/auth.module'
import { ChannelModule } from './channel/channel.module'
import { CleanupModule } from './cleanup/cleanup.module'
import { ConfigModule } from './common/config.module'
import { DatabaseModule } from './common/database.module'
import { RedisModule } from './common/redis.module'
import { GatewayModule } from './gateway/gateway.module'
import { IdentityModule } from './identity/identity.module'
import { MessageModule } from './message/message.module'
import { UnreadModule } from './unread/unread.module'

@Module({
  imports: [ConfigModule, DatabaseModule, RedisModule, AuthModule, IdentityModule, MessageModule, UnreadModule, GatewayModule, ChannelModule, CleanupModule],
})
export class AppModule {}
