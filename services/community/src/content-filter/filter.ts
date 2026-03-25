import type { FilterMatch, FilterResult } from './types'

interface TrieNode {
  children: Map<string, TrieNode>
  fail: TrieNode | null
  output: Array<{ word: string, category: string }>
  depth: number
}

// Normalization: lowercase, fullwidth->halfwidth, remove zero-width chars
// This prevents trivial bypass attempts

const FULLWIDTH_OFFSET = 0xFEE0
const ZERO_WIDTH_RE = /[\u200B-\u200D\uFEFF\u00AD]/g

function normalize(text: string): string {
  let result = ''
  for (let i = 0; i < text.length; i++) {
    let code = text.charCodeAt(i)
    // Fullwidth ASCII (! - ~) -> halfwidth (! - ~)
    if (code >= 0xFF01 && code <= 0xFF5E) {
      code -= FULLWIDTH_OFFSET
    }
    // Fullwidth space -> space
    if (code === 0x3000) {
      code = 0x20
    }
    result += String.fromCharCode(code)
  }
  // Remove zero-width characters, then lowercase
  return result.replace(ZERO_WIDTH_RE, '').toLowerCase()
}

export class SensitiveWordFilter {
  private root: TrieNode

  constructor(words: Array<{ word: string, category: string }>) {
    this.root = this.createNode(0)
    this.buildTrie(words)
    this.buildFailureLinks()
  }

  private createNode(depth: number): TrieNode {
    return { children: new Map(), fail: null, output: [], depth }
  }

  private buildTrie(words: Array<{ word: string, category: string }>) {
    for (const { word, category } of words) {
      const normalized = normalize(word)
      if (!normalized)
        continue

      let node = this.root
      for (let i = 0; i < normalized.length; i++) {
        const ch = normalized[i]!
        let child = node.children.get(ch)
        if (!child) {
          child = this.createNode(i + 1)
          node.children.set(ch, child)
        }
        node = child
      }
      node.output.push({ word, category })
    }
  }

  private buildFailureLinks() {
    const queue: TrieNode[] = []

    // Depth 1: fail -> root
    for (const child of this.root.children.values()) {
      child.fail = this.root
      queue.push(child)
    }

    // BFS
    while (queue.length > 0) {
      const current = queue.shift()!
      for (const [ch, child] of current.children) {
        let failNode = current.fail
        while (failNode && !failNode.children.has(ch)) {
          failNode = failNode.fail
        }
        child.fail = failNode ? failNode.children.get(ch)! : this.root
        // Merge suffix outputs
        if (child.fail !== child) {
          child.output = [...child.output, ...child.fail.output]
        }
        queue.push(child)
      }
    }
  }

  scan(text: string): FilterResult {
    const normalized = normalize(text)
    const matches: FilterMatch[] = []
    const categorySet = new Set<string>()
    let node = this.root

    for (let i = 0; i < normalized.length; i++) {
      const ch = normalized[i]!
      while (node !== this.root && !node.children.has(ch)) {
        node = node.fail ?? this.root
      }
      node = node.children.get(ch) ?? this.root

      for (const { word, category } of node.output) {
        matches.push({
          word,
          category,
          position: i - normalize(word).length + 1,
        })
        categorySet.add(category)
      }
    }

    return {
      matched: matches.length > 0,
      matches,
      categories: [...categorySet],
    }
  }

  get wordCount(): number {
    let count = 0
    const visit = (node: TrieNode) => {
      // Count only terminal output entries that originate at this node's depth
      count += node.output.filter(o => normalize(o.word).length === node.depth).length
      for (const child of node.children.values()) {
        visit(child)
      }
    }
    visit(this.root)
    return count
  }
}
