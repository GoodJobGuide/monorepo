export interface FilterMatch {
  word: string
  category: string
  position: number
}

export interface FilterResult {
  matched: boolean
  matches: FilterMatch[]
  categories: string[]
}
