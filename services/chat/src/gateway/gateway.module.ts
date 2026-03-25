import { Module } from '@nestjs/common'
import { IdentityModule } from '../identity/identity.module'
import { MessageModule } from '../message/message.module'
import { UnreadModule } from '../unread/unread.module'
import { ChatGateway } from './chat.gateway'

@Module({
  imports: [IdentityModule, MessageModule, UnreadModule],
  providers: [ChatGateway],
})
export class GatewayModule {}
