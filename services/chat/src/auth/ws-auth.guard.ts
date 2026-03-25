import type { CanActivate, ExecutionContext } from '@nestjs/common'
import type { Socket } from 'socket.io'
import type { AuthService } from './auth.service'
import { Inject, Injectable } from '@nestjs/common'
import { AuthService as AuthServiceClass } from './auth.service'

@Injectable()
export class WsAuthGuard implements CanActivate {
  constructor(@Inject(AuthServiceClass) private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client = context.switchToWs().getClient<Socket>()
    const cookieHeader = client.handshake.headers.cookie
    const sessionId = this.authService.parseCookieSessionId(cookieHeader)

    if (!sessionId) {
      return false
    }

    const session = await this.authService.validateSession(sessionId)
    if (!session) {
      return false
    }

    client.data.userId = session.userId
    return true
  }
}
