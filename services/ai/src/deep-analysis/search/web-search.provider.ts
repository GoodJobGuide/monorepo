import type { DatabaseClient } from '@goodjob/db'
import type { SearchProvider, SearchResult } from './search.interface'
import { getAiSystemConfigs } from '@goodjob/db'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { DATABASE_CLIENT } from '../../common/constants'

interface GoogleSearchItem {
  link?: string
  title?: string
  snippet?: string
}

interface GoogleSearchResponse {
  items?: GoogleSearchItem[]
  error?: { message?: string }
}

@Injectable()
export class WebSearchProvider implements SearchProvider {
  private readonly logger = new Logger(WebSearchProvider.name)

  constructor(
    @Inject(DATABASE_CLIENT) private readonly db: DatabaseClient,
  ) {}

  async search(query: string, maxResults = 5): Promise<SearchResult[]> {
    const configs = await getAiSystemConfigs(this.db)
    const apiKey = configs.get('ai_web_search_api_key')?.trim()
    if (!apiKey) {
      this.logger.debug('搜索 API Key 未配置，跳过联网搜索')
      return []
    }

    const providerType = configs.get('ai_web_search_provider') ?? 'google'
    const cx = configs.get('ai_web_search_cx') ?? ''

    if (providerType === 'google') {
      return this.searchGoogle(query, apiKey, cx, maxResults)
    }

    this.logger.warn(`Unknown search provider: ${providerType}, falling back to empty results`)
    return []
  }

  private async searchGoogle(
    query: string,
    apiKey: string,
    cx: string,
    maxResults: number,
  ): Promise<SearchResult[]> {
    const url = new URL('https://www.googleapis.com/customsearch/v1')
    url.searchParams.set('key', apiKey)
    url.searchParams.set('cx', cx)
    url.searchParams.set('q', query)
    url.searchParams.set('num', String(Math.min(maxResults, 10)))

    try {
      const response = await fetch(url.toString())
      if (!response.ok) {
        this.logger.warn(`Google search API error: ${response.status} ${response.statusText}`)
        return []
      }

      const data = await response.json() as GoogleSearchResponse
      if (data.error) {
        this.logger.warn(`Google search error: ${data.error.message ?? 'unknown'}`)
        return []
      }

      return (data.items ?? []).map(item => ({
        url: item.link ?? '',
        title: item.title ?? '',
        snippet: item.snippet ?? '',
      }))
    }
    catch (error) {
      this.logger.error(`Web search failed: ${error instanceof Error ? error.message : String(error)}`)
      return []
    }
  }
}
