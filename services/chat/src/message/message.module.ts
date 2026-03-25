import { Module } from '@nestjs/common'
import { MessageService } from './message.service'

@Module({
  exports: [MessageService],
  providers: [MessageService],
})
export class MessageModule {}
