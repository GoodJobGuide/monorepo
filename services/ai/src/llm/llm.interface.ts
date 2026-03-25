export interface LlmOptions {
  maxTokens?: number
  model?: string
  temperature?: number
}

export interface LlmResult {
  content: string
  model: string
  tokenUsage: { input: number, output: number }
}

export interface LlmStreamChunk {
  content: string
  done: boolean
}

export interface LlmProvider {
  generate: (systemPrompt: string, userPrompt: string, options?: LlmOptions) => Promise<LlmResult>
  getModelName: () => Promise<string>
  getProviderName: () => Promise<string>
  stream: (systemPrompt: string, userPrompt: string, options?: LlmOptions) => AsyncIterable<LlmStreamChunk>
}

export const LLM_PROVIDER = 'LLM_PROVIDER'
