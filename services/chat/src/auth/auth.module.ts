import { Global, Module } from '@nestjs/common'
import { AuthService } from './auth.service'
import { WsAuthGuard } from './ws-auth.guard'

@Global()
@Module({
  exports: [AuthService, WsAuthGuard],
  providers: [AuthService, WsAuthGuard],
})
export class AuthModule {}
