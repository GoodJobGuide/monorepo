import type { INestApplication } from '@nestjs/common'
import type { ServerOptions } from 'socket.io'
import { IoAdapter } from '@nestjs/platform-socket.io'
import { createAdapter } from '@socket.io/redis-adapter'
import { createRedisClient } from '../redis'

export class RedisIoAdapter extends IoAdapter {
  private adapterConstructor: ReturnType<typeof createAdapter> | null = null

  constructor(app: INestApplication) {
    super(app)
  }

  async connectToRedis(redisUrl: string): Promise<void> {
    const pubClient = createRedisClient(redisUrl)
    const subClient = pubClient.duplicate()

    await Promise.all([pubClient.connect(), subClient.connect()])

    this.adapterConstructor = createAdapter(pubClient, subClient)
  }

  createIOServer(port: number, options?: Partial<ServerOptions>) {
    const server = super.createIOServer(port, options) as ReturnType<IoAdapter['createIOServer']>
    if (this.adapterConstructor) {
      server.adapter(this.adapterConstructor)
    }
    return server
  }
}
