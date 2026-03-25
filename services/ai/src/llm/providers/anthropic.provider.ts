import type { DatabaseClient } from '@goodjob/db'
import type { LlmOptions, LlmProvider, LlmResult, LlmStreamChunk } from '../llm.interface'
import Anthropic from '@anthropic-ai/sdk'
import { getAiSystemConfigs } from '@goodjob/db'

const DEFAULT_MODEL = 'claude-sonnet-4-20250514'

export class AnthropicProvider implements LlmProvider {
  private cachedClient: Anthropic | null = null
  private cachedApiKey: string | null = null

  constructor(private readonly db: DatabaseClient) {}

  async getProviderName(): Promise<string> {
    return 'anthropic'
  }

  async getModelName(): Promise<string> {
    const configs = await getAiSystemConfigs(this.db)
    return configs.get('ai_llm_model') ?? DEFAULT_MODEL
  }

  private getClient(configs: Map<string, string>): Anthropic {
    const apiKey = configs.get('ai_llm_api_key')?.trim()
    if (!apiKey) {
      throw new Error('AI LLM API Key 未配置，请在管理后台「AI 配置」中设置')
    }

    if (this.cachedClient && this.cachedApiKey === apiKey) {
      return this.cachedClient
    }

    const baseURL = configs.get('ai_llm_api_base_url')?.trim() || undefined
    this.cachedClient = new Anthropic({ apiKey, timeout: 60000, ...(baseURL ? { baseURL } : {}) })
    this.cachedApiKey = apiKey
    return this.cachedClient
  }

  async generate(systemPrompt: string, userPrompt: string, options?: LlmOptions): Promise<LlmResult> {
    const configs = await getAiSystemConfigs(this.db)

    const model = options?.model ?? configs.get('ai_llm_model') ?? DEFAULT_MODEL
    const temperature = options?.temperature ?? Number(configs.get('ai_llm_temperature') ?? '0.3')
    const maxTokens = options?.maxTokens ?? Number(configs.get('ai_llm_max_tokens') ?? '2000')

    const client = this.getClient(configs)

    const response = await client.messages.create({
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: userPrompt }],
      model,
      system: systemPrompt,
      temperature,
    })

    let content = ''
    for (const block of response.content) {
      if (block.type === 'text') {
        content += block.text
      }
    }

    return {
      content,
      model: response.model,
      tokenUsage: {
        input: response.usage.input_tokens,
        output: response.usage.output_tokens,
      },
    }
  }

  async* stream(systemPrompt: string, userPrompt: string, options?: LlmOptions): AsyncIterable<LlmStreamChunk> {
    const configs = await getAiSystemConfigs(this.db)

    const model = options?.model ?? configs.get('ai_llm_model') ?? DEFAULT_MODEL
    const temperature = options?.temperature ?? Number(configs.get('ai_llm_temperature') ?? '0.3')
    const maxTokens = options?.maxTokens ?? Number(configs.get('ai_llm_max_tokens') ?? '2000')

    const client = this.getClient(configs)

    const response = await client.messages.create({
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: userPrompt }],
      model,
      stream: true,
      system: systemPrompt,
      temperature,
    })

    for await (const event of response) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        yield { content: event.delta.text, done: false }
      }
      else if (event.type === 'message_stop') {
        yield { content: '', done: true }
      }
    }

    yield { content: '', done: true }
  }
}
