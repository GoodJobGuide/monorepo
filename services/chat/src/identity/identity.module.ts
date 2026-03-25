import { Module } from '@nestjs/common'
import { IdentityService } from './identity.service'

@Module({
  exports: [IdentityService],
  providers: [IdentityService],
})
export class IdentityModule {}
