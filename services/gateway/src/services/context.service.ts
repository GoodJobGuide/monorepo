import type { IncomingMessage } from 'node:http'
import type { RequestContext } from '../types'
import { Injectable } from '@nestjs/common'
import { createRequestContext, writeAccessLog } from '../context'

@Injectable()
export class ContextService {
  createContext(request: IncomingMessage, pathname: string): RequestContext {
    return createRequestContext(request, pathname)
  }

  writeLog(entry: Record<string, unknown>) {
    writeAccessLog(entry)
  }
}
