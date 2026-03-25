import { Module } from '@nestjs/common'
import { IdentityModule } from '../identity/identity.module'
import { MessageModule } from '../message/message.module'
import { UnreadModule } from '../unread/unread.module'
import { ChannelController } from './channel.controller'

@Module({
  imports: [IdentityModule, MessageModule, UnreadModule],
  controllers: [ChannelController],
})
export class ChannelModule {}
