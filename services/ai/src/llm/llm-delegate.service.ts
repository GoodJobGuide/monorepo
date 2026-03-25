import type { DatabaseClient } from '@goodjob/db'
import type { LlmOptions, LlmProvider, LlmResult, LlmStreamChunk } from './llm.interface'
import { getAiSystemConfigs, schema } from '@goodjob/db'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { and, eq, gte, sql } from 'drizzle-orm'
import { DATABASE_CLIENT } from '../common/constants'
import { AnthropicProvider } from './providers/anthropic.provider'
import { DeepSeekProvider } from './providers/deepseek.provider'
import { OpenAiProvider } from './providers/openai.provider'
import { ZhipuProvider } from './providers/zhipu.provider'

/**
 * 代理服务：根据 DB 配置动态选择 LLM Provider，支持热切换和 Token 预算检查。
 * 替代原有的 factory 模式，无需重启即可切换 Provider。
 */
@Injectable()
export class LlmDelegateService implements LlmProvider {
  private readonly logger = new Logger(LlmDelegateService.name)
  private readonly providers = new Map<string, LlmProvider>()

  constructor(
    @Inject(DATABASE_CLIENT) private readonly db: DatabaseClient,
  ) {}

  async getProviderName(): Promise<string> {
    const provider = await this.getActiveProvider()
    return provider.getProviderName()
  }

  async getModelName(): Promise<string> {
    const provider = await this.getActiveProvider()
    return provider.getModelName()
  }

  async generate(systemPrompt: string, userPrompt: string, options?: LlmOptions): Promise<LlmResult> {
    await this.checkTokenBudget()
    const provider = await this.getActiveProvider()
    return provider.generate(systemPrompt, userPrompt, options)
  }

  async* stream(systemPrompt: string, userPrompt: string, options?: LlmOptions): AsyncIterable<LlmStreamChunk> {
    await this.checkTokenBudget()
    const provider = await this.getActiveProvider()
    yield* provider.stream(systemPrompt, userPrompt, options)
  }

  /** 根据 DB 配置动态获取当前 Provider 实例（支持热切换） */
  private async getActiveProvider(): Promise<LlmProvider> {
    const configs = await getAiSystemConfigs(this.db)
    const providerName = configs.get('ai_llm_provider') ?? 'openai'

    let provider = this.providers.get(providerName)
    if (!provider) {
      provider = this.createProvider(providerName)
      this.providers.set(providerName, provider)
    }
    return provider
  }

  private createProvider(name: string): LlmProvider {
    switch (name) {
      case 'anthropic':
        return new AnthropicProvider(this.db)
      case 'deepseek':
        return new DeepSeekProvider(this.db)
      case 'zhipu':
        return new ZhipuProvider(this.db)
      case 'openai':
        return new OpenAiProvider(this.db)
      default:
        this.logger.warn(`LLM provider "${name}" 不受支持，回退到 openai`)
        return new OpenAiProvider(this.db)
    }
  }

  /** 检查每日 Token 预算，超限抛 Error('TOKEN_BUDGET_EXCEEDED') */
  private async checkTokenBudget(): Promise<void> {
    const configs = await getAiSystemConfigs(this.db)
    const budgetStr = configs.get('ai_daily_token_budget') ?? '0'
    const budget = Number(budgetStr)
    if (budget <= 0)
      return // 0 = 无上限

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const [row] = await this.db
      .select({
        total: sql<string>`coalesce(sum(${schema.v1AiUsageLogs.inputTokens} + ${schema.v1AiUsageLogs.outputTokens}), 0)`,
      })
      .from(schema.v1AiUsageLogs)
      .where(and(
        gte(schema.v1AiUsageLogs.createdAt, today),
        eq(schema.v1AiUsageLogs.success, true),
      ))

    const used = Number(row?.total ?? 0)
    if (used >= budget) {
      throw new Error('TOKEN_BUDGET_EXCEEDED')
    }
  }
}
