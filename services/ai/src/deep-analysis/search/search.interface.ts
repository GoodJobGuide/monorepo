export interface SearchResult {
  url: string
  title: string
  snippet: string
}

export interface SearchProvider {
  search: (query: string, maxResults?: number) => Promise<SearchResult[]>
}

export const SEARCH_PROVIDER = 'SEARCH_PROVIDER'
