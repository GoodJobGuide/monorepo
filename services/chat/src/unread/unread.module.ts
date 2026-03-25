import { Module } from '@nestjs/common'
import { UnreadService } from './unread.service'

@Module({
  providers: [UnreadService],
  exports: [UnreadService],
})
export class UnreadModule {}
