import type { ResolvedRoutePolicy, UpstreamName } from '../types'
import { Injectable } from '@nestjs/common'
import { resolveRoutePolicy } from '../policies'

@Injectable()
export class PolicyService {
  resolve(params: { method: string, pathname: string, upstreamName: UpstreamName }): ResolvedRoutePolicy {
    return resolveRoutePolicy(params)
  }
}
