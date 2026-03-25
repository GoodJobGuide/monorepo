import type { DatabaseClient } from '@goodjob/db'
import type { LlmProvider } from '../llm/llm.interface'
import { listPostsForAggregation, schema } from '@goodjob/db'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { and, eq } from 'drizzle-orm'
import { DATABASE_CLIENT } from '../common/constants'
import { applyLocaleToPrompt } from '../common/locale'
import { computeFingerprint } from '../common/utils'
import { LLM_PROVIDER } from '../llm/llm.interface'
import { PromptService } from '../prompt/prompt.service'

export type PeriodType = 'daily' | 'weekly' | 'rolling'

@Injectable()
export class AggregationService {
  private readonly logger = new Logger(AggregationService.name)

  constructor(
    @Inject(DATABASE_CLIENT) private readonly db: DatabaseClient,
    @Inject(LLM_PROVIDER) private readonly llm: LlmProvider,
    @Inject(PromptService) private readonly promptService: PromptService,
  ) {}

  /** 计算时间范围内帖子的内容指纹 */
  computeAggregationFingerprint(
    postTitles: string[],
    periodStart: Date,
    periodEnd: Date,
  ): string {
    const raw = `${postTitles.join('|')}|${periodStart.toISOString()}|${periodEnd.toISOString()}`
    return computeFingerprint(raw)
  }

  /** 计算周期的开始和结束时间 */
  computePeriodRange(periodType: PeriodType, rollingDays = 7): { periodStart: Date, periodEnd: Date } {
    const now = new Date()
    if (periodType === 'daily') {
      const periodEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0)
      const periodStart = new Date(periodEnd.getTime() - 24 * 60 * 60 * 1000)
      return { periodStart, periodEnd }
    }
    if (periodType === 'weekly') {
      const dayOfWeek = now.getDay() // 0=Sunday, 1=Monday ...
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1
      const periodEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysToMonday, 0, 0, 0, 0)
      const periodStart = new Date(periodEnd.getTime() - 7 * 24 * 60 * 60 * 1000)
      return { periodStart, periodEnd }
    }
    // rolling
    const periodEnd = now
    const periodStart = new Date(now.getTime() - rollingDays * 24 * 60 * 60 * 1000)
    return { periodStart, periodEnd }
  }

  /** 查询 DB 中已存在的聚合缓存 */
  async getCachedAggregation(boardId: bigint, periodType: PeriodType) {
    const rows = await this.db.select({
      targetType: schema.v1AiAggregations.targetType,
      periodType: schema.v1AiAggregations.periodType,
      periodStart: schema.v1AiAggregations.periodStart,
      periodEnd: schema.v1AiAggregations.periodEnd,
      summary: schema.v1AiAggregations.summary,
      hotTopics: schema.v1AiAggregations.hotTopics,
      trendAnalysis: schema.v1AiAggregations.trendAnalysis,
      stats: schema.v1AiAggregations.stats,
      contentFingerprint: schema.v1AiAggregations.contentFingerprint,
      model: schema.v1AiAggregations.model,
      tokenUsage: schema.v1AiAggregations.tokenUsage,
    })
      .from(schema.v1AiAggregations)
      .where(and(
        eq(schema.v1AiAggregations.targetType, 'board'),
        eq(schema.v1AiAggregations.targetId, boardId),
        eq(schema.v1AiAggregations.periodType, periodType),
      ))
      .limit(1)
    return rows[0] ?? null
  }

  /** 生成聚合总结并写入 DB */
  async generateAggregation(
    boardId: bigint,
    periodType: PeriodType,
    periodStart: Date,
    periodEnd: Date,
  ) {
    const posts = await listPostsForAggregation(this.db, boardId, periodStart, periodEnd)
    if (posts.length === 0) {
      this.logger.log(`板块 ${boardId} 在 ${periodType} 周期内无帖子，跳过聚合`)
      return null
    }

    const postTitles = posts.map(p => p.title)
    const fingerprint = this.computeAggregationFingerprint(postTitles, periodStart, periodEnd)

    // 检查指纹是否一致（内容未变化则无需重新生成）
    const cached = await this.getCachedAggregation(boardId, periodType)
    if (cached && cached.contentFingerprint === fingerprint) {
      return cached
    }

    const template = await this.promptService.getTemplate('board_aggregation', boardId)
    if (!template) {
      this.logger.warn(`板块 ${boardId} 未找到 board_aggregation prompt 模板`)
      return null
    }

    const systemPrompt = template.systemPrompt ?? ''
    const postListText = posts
      .map((p, i) => `${i + 1}. ${p.title}${p.excerpt ? ` — ${p.excerpt}` : ''}`)
      .join('\n')
    const userPrompt = this.promptService.renderTemplate(
      template.userPromptTemplate ?? '',
      {
        'board.id': String(boardId),
        'period.type': periodType,
        'period.start': periodStart.toISOString(),
        'period.end': periodEnd.toISOString(),
        'posts.count': String(posts.length),
        'posts.list': postListText,
      },
    )

    const providerName = await this.llm.getProviderName()

    const startTime = Date.now()
    let result
    try {
      result = await this.llm.generate(systemPrompt, userPrompt)
    }
    catch (error) {
      await this.db.insert(schema.v1AiUsageLogs).values({
        category: 'board_aggregation',
        targetId: String(boardId),
        model: 'unknown',
        provider: 'unknown',
        inputTokens: 0,
        outputTokens: 0,
        latencyMs: Date.now() - startTime,
        success: false,
        errorMessage: error instanceof Error ? error.message : String(error),
      })
      return null
    }
    const latencyMs = Date.now() - startTime

    let parsed: Record<string, unknown>
    try {
      parsed = JSON.parse(result.content) as Record<string, unknown>
    }
    catch {
      await this.db.insert(schema.v1AiUsageLogs).values({
        category: 'board_aggregation',
        targetId: String(boardId),
        model: result.model,
        provider: providerName,
        inputTokens: result.tokenUsage.input,
        outputTokens: result.tokenUsage.output,
        latencyMs,
        success: false,
        errorMessage: `Invalid JSON: ${result.content.slice(0, 200)}`,
      })
      return null
    }

    const values = {
      targetType: 'board' as const,
      targetId: boardId,
      periodType,
      periodStart,
      periodEnd,
      summary: typeof parsed.summary === 'string' ? parsed.summary : null,
      hotTopics: Array.isArray(parsed.hotTopics)
        ? parsed.hotTopics as Array<{ title: string, count: number, summary: string }>
        : null,
      trendAnalysis: parsed.trendAnalysis != null && typeof parsed.trendAnalysis === 'object'
        ? parsed.trendAnalysis as Record<string, unknown>
        : null,
      stats: parsed.stats != null && typeof parsed.stats === 'object'
        ? parsed.stats as Record<string, number>
        : null,
      contentFingerprint: fingerprint,
      model: result.model,
      tokenUsage: result.tokenUsage.input + result.tokenUsage.output,
    }

    if (cached) {
      await this.db.update(schema.v1AiAggregations)
        .set({ ...values, updatedAt: new Date() })
        .where(and(
          eq(schema.v1AiAggregations.targetType, 'board'),
          eq(schema.v1AiAggregations.targetId, boardId),
          eq(schema.v1AiAggregations.periodType, periodType),
        ))
    }
    else {
      await this.db.insert(schema.v1AiAggregations).values(values)
    }

    await this.db.insert(schema.v1AiUsageLogs).values({
      category: 'board_aggregation',
      targetId: String(boardId),
      model: result.model,
      provider: providerName,
      inputTokens: result.tokenUsage.input,
      outputTokens: result.tokenUsage.output,
      latencyMs,
      success: true,
    })

    return values
  }

  /** 流式生成聚合总结并落库 */
  async streamAggregation(
    boardId: bigint,
    periodType: PeriodType,
    periodStart: Date,
    periodEnd: Date,
    onChunk: (chunk: string) => void,
    locale?: string,
  ): Promise<Record<string, unknown> | null> {
    const posts = await listPostsForAggregation(this.db, boardId, periodStart, periodEnd)
    if (posts.length === 0)
      return null

    const postTitles = posts.map(p => p.title)
    const fingerprint = this.computeAggregationFingerprint(postTitles, periodStart, periodEnd)

    const template = await this.promptService.getTemplate('board_aggregation', boardId)
    if (!template)
      return null

    const systemPrompt = applyLocaleToPrompt(template.systemPrompt ?? '', locale ?? 'zh-CN')
    const postListText = posts
      .map((p, i) => `${i + 1}. ${p.title}${p.excerpt ? ` — ${p.excerpt}` : ''}`)
      .join('\n')
    const userPrompt = this.promptService.renderTemplate(
      template.userPromptTemplate ?? '',
      {
        'board.id': String(boardId),
        'period.type': periodType,
        'period.start': periodStart.toISOString(),
        'period.end': periodEnd.toISOString(),
        'posts.count': String(posts.length),
        'posts.list': postListText,
      },
    )

    const [providerName, modelName] = await Promise.all([
      this.llm.getProviderName(),
      this.llm.getModelName(),
    ])

    const startTime = Date.now()
    let fullContent = ''

    try {
      for await (const chunk of this.llm.stream(systemPrompt, userPrompt)) {
        if (chunk.content) {
          fullContent += chunk.content
          onChunk(chunk.content)
        }
      }
    }
    catch (error) {
      await this.db.insert(schema.v1AiUsageLogs).values({
        category: 'board_aggregation',
        targetId: String(boardId),
        model: modelName,
        provider: providerName,
        inputTokens: 0,
        outputTokens: 0,
        latencyMs: Date.now() - startTime,
        success: false,
        errorMessage: error instanceof Error ? error.message : String(error),
      })
      return null
    }

    const latencyMs = Date.now() - startTime

    let parsed: Record<string, unknown>
    try {
      parsed = JSON.parse(fullContent) as Record<string, unknown>
    }
    catch {
      await this.db.insert(schema.v1AiUsageLogs).values({
        category: 'board_aggregation',
        targetId: String(boardId),
        model: modelName,
        provider: providerName,
        inputTokens: 0,
        outputTokens: 0,
        latencyMs,
        success: false,
        errorMessage: `Invalid JSON: ${fullContent.slice(0, 200)}`,
      })
      return null
    }

    const cached = await this.getCachedAggregation(boardId, periodType)
    const values = {
      targetType: 'board' as const,
      targetId: boardId,
      periodType,
      periodStart,
      periodEnd,
      summary: typeof parsed.summary === 'string' ? parsed.summary : null,
      hotTopics: Array.isArray(parsed.hotTopics)
        ? parsed.hotTopics as Array<{ title: string, count: number, summary: string }>
        : null,
      trendAnalysis: parsed.trendAnalysis != null && typeof parsed.trendAnalysis === 'object'
        ? parsed.trendAnalysis as Record<string, unknown>
        : null,
      stats: parsed.stats != null && typeof parsed.stats === 'object'
        ? parsed.stats as Record<string, number>
        : null,
      contentFingerprint: fingerprint,
      model: modelName,
      tokenUsage: 0,
    }

    if (cached) {
      await this.db.update(schema.v1AiAggregations)
        .set({ ...values, updatedAt: new Date() })
        .where(and(
          eq(schema.v1AiAggregations.targetType, 'board'),
          eq(schema.v1AiAggregations.targetId, boardId),
          eq(schema.v1AiAggregations.periodType, periodType),
        ))
    }
    else {
      await this.db.insert(schema.v1AiAggregations).values(values)
    }

    await this.db.insert(schema.v1AiUsageLogs).values({
      category: 'board_aggregation',
      targetId: String(boardId),
      model: modelName,
      provider: providerName,
      inputTokens: 0,
      outputTokens: 0,
      latencyMs,
      success: true,
    })

    return values
  }
}
