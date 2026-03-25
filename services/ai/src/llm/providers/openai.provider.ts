import type { DatabaseClient } from '@goodjob/db'
import type { LlmOptions, LlmProvider, LlmResult, LlmStreamChunk } from '../llm.interface'
import { getAiSystemConfigs } from '@goodjob/db'
import OpenAI from 'openai'

const DEFAULT_MODEL = 'gpt-4o-mini'

export class OpenAiProvider implements LlmProvider {
  private cachedClient: OpenAI | null = null
  private cachedApiKey: string | null = null
  private cachedBaseURL: string | null = null

  constructor(private readonly db: DatabaseClient) {}

  async getProviderName(): Promise<string> {
    return 'openai'
  }

  async getModelName(): Promise<string> {
    const configs = await getAiSystemConfigs(this.db)
    return configs.get('ai_llm_model') ?? DEFAULT_MODEL
  }

  private getClient(configs: Map<string, string>): OpenAI {
    const apiKey = configs.get('ai_llm_api_key')?.trim()
    if (!apiKey) {
      throw new Error('AI LLM API Key 未配置，请在管理后台「AI 配置」中设置')
    }

    const baseURL = configs.get('ai_llm_api_base_url')?.trim() || undefined

    if (this.cachedClient && this.cachedApiKey === apiKey && this.cachedBaseURL === (baseURL ?? null)) {
      return this.cachedClient
    }

    this.cachedClient = new OpenAI({ apiKey, timeout: 60000, ...(baseURL ? { baseURL } : {}) })
    this.cachedApiKey = apiKey
    this.cachedBaseURL = baseURL ?? null
    return this.cachedClient
  }

  async generate(systemPrompt: string, userPrompt: string, options?: LlmOptions): Promise<LlmResult> {
    const configs = await getAiSystemConfigs(this.db)

    const model = options?.model ?? configs.get('ai_llm_model') ?? DEFAULT_MODEL
    const temperature = options?.temperature ?? Number(configs.get('ai_llm_temperature') ?? '0.3')
    const maxTokens = options?.maxTokens ?? Number(configs.get('ai_llm_max_tokens') ?? '2000')

    const client = this.getClient(configs)

    const response = await client.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: maxTokens,
      model,
      temperature,
    })

    const content = response.choices[0]?.message?.content ?? ''

    return {
      content,
      model: response.model,
      tokenUsage: {
        input: response.usage?.prompt_tokens ?? 0,
        output: response.usage?.completion_tokens ?? 0,
      },
    }
  }

  async* stream(systemPrompt: string, userPrompt: string, options?: LlmOptions): AsyncIterable<LlmStreamChunk> {
    const configs = await getAiSystemConfigs(this.db)

    const model = options?.model ?? configs.get('ai_llm_model') ?? DEFAULT_MODEL
    const temperature = options?.temperature ?? Number(configs.get('ai_llm_temperature') ?? '0.3')
    const maxTokens = options?.maxTokens ?? Number(configs.get('ai_llm_max_tokens') ?? '2000')

    const client = this.getClient(configs)

    const stream = await client.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: maxTokens,
      model,
      stream: true,
      temperature,
    })

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content ?? ''
      const finishReason = chunk.choices[0]?.finish_reason
      yield { content, done: finishReason === 'stop' || finishReason === 'length' }
    }

    yield { content: '', done: true }
  }
}
