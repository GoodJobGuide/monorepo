import type { DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { LlmProvider } from '../llm/llm.interface'
import { getPostForAiSummary, schema } from '@goodjob/db'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { eq } from 'drizzle-orm'
import { DATABASE_CLIENT, REDIS_CLIENT } from '../common/constants'
import { applyLocaleToPrompt } from '../common/locale'
import { computeFingerprint } from '../common/utils'
import { LLM_PROVIDER } from '../llm/llm.interface'
import { PromptService } from '../prompt/prompt.service'

/** Redis 锁 TTL（秒），防止进程崩溃后死锁 */
const LOCK_TTL_SECONDS = 120

@Injectable()
export class SummaryService {
  private readonly logger = new Logger(SummaryService.name)

  constructor(
    @Inject(DATABASE_CLIENT) private readonly db: DatabaseClient,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    @Inject(LLM_PROVIDER) private readonly llm: LlmProvider,
    @Inject(PromptService) private readonly promptService: PromptService,
  ) {}

  /** 获取缓存的总结 */
  async getCachedSummary(postId: string) {
    const rows = await this.db.select({
      postId: schema.v1AiSummaries.postId,
      summary: schema.v1AiSummaries.summary,
      keyPoints: schema.v1AiSummaries.keyPoints,
      dimensions: schema.v1AiSummaries.dimensions,
      qualityLabel: schema.v1AiSummaries.qualityLabel,
      contentFingerprint: schema.v1AiSummaries.contentFingerprint,
      model: schema.v1AiSummaries.model,
      tokenUsage: schema.v1AiSummaries.tokenUsage,
    })
      .from(schema.v1AiSummaries)
      .where(eq(schema.v1AiSummaries.postId, postId))
      .limit(1)
    return rows[0] ?? null
  }

  /** 计算内容指纹（含 locale，语言切换时缓存自动失效） */
  computeFingerprint(content: string, updatedAt: string, commentCount: number, lastCommentAt: string | null, locale = 'zh-CN'): string {
    const raw = `${content}|${updatedAt}|${commentCount}|${lastCommentAt ?? 'none'}|${locale}`
    return computeFingerprint(raw)
  }

  /** 获取帖子数据并计算当前指纹 */
  async getPostDataAndFingerprint(postId: string, locale = 'zh-CN') {
    const post = await getPostForAiSummary(this.db, postId)
    if (!post)
      return null
    const fingerprint = this.computeFingerprint(
      post.content ?? '',
      String(post.updatedAt),
      post.commentCount,
      post.lastCommentAt ? String(post.lastCommentAt) : null,
      locale,
    )
    return { post, fingerprint }
  }

  /** 检查缓存是否有效（有且指纹匹配） */
  async checkCache(postId: string, locale = 'zh-CN') {
    const cached = await this.getCachedSummary(postId)
    if (!cached)
      return { cached: null, needsRefresh: true }
    const postData = await this.getPostDataAndFingerprint(postId, locale)
    if (!postData)
      return { cached: null, needsRefresh: false }
    if (cached.contentFingerprint === postData.fingerprint) {
      return { cached, needsRefresh: false }
    }
    return { cached, needsRefresh: true, postData }
  }

  /** 检查指定帖子是否正在生成中（Redis 锁） */
  async isGenerating(postId: string): Promise<boolean> {
    const result = await this.redis.exists(`ai:lock:summary:${postId}`)
    return result === 1
  }

  /** 尝试获取 Redis 分布式锁 */
  private async acquireLock(postId: string): Promise<boolean> {
    const result = await this.redis.set(`ai:lock:summary:${postId}`, '1', 'EX', LOCK_TTL_SECONDS, 'NX')
    return result === 'OK'
  }

  /** 释放 Redis 分布式锁 */
  private async releaseLock(postId: string): Promise<void> {
    await this.redis.del(`ai:lock:summary:${postId}`)
  }

  /** 生成总结并保存到 DB */
  async generateAndSave(postId: string) {
    if (!await this.acquireLock(postId)) {
      return null
    }

    try {
      return await this._doGenerateAndSave(postId)
    }
    finally {
      await this.releaseLock(postId)
    }
  }

  private async _doGenerateAndSave(postId: string) {
    const postData = await this.getPostDataAndFingerprint(postId)
    if (!postData)
      return null
    const { post, fingerprint } = postData

    // 检查缓存指纹
    const cached = await this.getCachedSummary(postId)
    if (cached && cached.contentFingerprint === fingerprint)
      return cached

    // 获取 prompt 模板
    const template = await this.promptService.getTemplate('post_summary', post.boardId)
    if (!template)
      return null

    const systemPrompt = template.systemPrompt ?? ''
    const userPrompt = this.promptService.renderTemplate(
      template.userPromptTemplate ?? '',
      {
        'post.title': post.title,
        'post.content': post.content ?? '',
        'post.board': String(post.boardId),
        'comments': (post.comments ?? []).join('\n---\n'),
      },
    )

    const providerName = await this.llm.getProviderName()

    const startTime = Date.now()
    let result
    try {
      result = await this.llm.generate(systemPrompt, userPrompt)
    }
    catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error)
      await this.db.insert(schema.v1AiUsageLogs).values({
        category: 'post_summary',
        targetId: postId,
        model: 'unknown',
        provider: 'unknown',
        inputTokens: 0,
        outputTokens: 0,
        latencyMs: Date.now() - startTime,
        success: false,
        errorMessage: errorMsg,
      })
      if (errorMsg === 'TOKEN_BUDGET_EXCEEDED')
        throw error
      return null
    }
    const latencyMs = Date.now() - startTime

    // 解析 JSON（LLM 输出可能不合法）
    let parsed: Record<string, unknown>
    try {
      parsed = JSON.parse(result.content) as Record<string, unknown>
    }
    catch {
      await this.db.insert(schema.v1AiUsageLogs).values({
        category: 'post_summary',
        targetId: postId,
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

    // Upsert
    const values = {
      postId,
      summary: typeof parsed.summary === 'string' ? parsed.summary : null,
      keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints as string[] : null,
      dimensions: parsed.dimensions != null && typeof parsed.dimensions === 'object' ? parsed.dimensions as Record<string, number> : null,
      qualityLabel: typeof parsed.qualityLabel === 'string' ? parsed.qualityLabel : null,
      contentFingerprint: fingerprint,
      model: result.model,
      tokenUsage: result.tokenUsage.input + result.tokenUsage.output,
    }

    if (cached) {
      await this.db.update(schema.v1AiSummaries)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(schema.v1AiSummaries.postId, postId))
    }
    else {
      await this.db.insert(schema.v1AiSummaries).values(values)
    }

    // 记录成功日志
    await this.db.insert(schema.v1AiUsageLogs).values({
      category: 'post_summary',
      targetId: postId,
      model: result.model,
      provider: providerName,
      inputTokens: result.tokenUsage.input,
      outputTokens: result.tokenUsage.output,
      latencyMs,
      success: true,
    })

    return values
  }

  /** 流式生成总结（返回 AsyncIterable<LlmStreamChunk> 并在完成后落库） */
  async streamAndSave(
    postId: string,
    onChunk: (chunk: string) => void,
    locale?: string,
  ): Promise<Record<string, unknown> | null> {
    if (!await this.acquireLock(postId)) {
      return null
    }

    try {
      return await this._doStreamAndSave(postId, onChunk, locale)
    }
    finally {
      await this.releaseLock(postId)
    }
  }

  private async _doStreamAndSave(
    postId: string,
    onChunk: (chunk: string) => void,
    locale?: string,
  ): Promise<Record<string, unknown> | null> {
    const postData = await this.getPostDataAndFingerprint(postId, locale)
    if (!postData)
      return null
    const { post, fingerprint } = postData

    // 获取 prompt 模板
    const template = await this.promptService.getTemplate('post_summary', post.boardId)
    if (!template)
      return null

    const systemPrompt = applyLocaleToPrompt(template.systemPrompt ?? '', locale ?? 'zh-CN')
    const userPrompt = this.promptService.renderTemplate(
      template.userPromptTemplate ?? '',
      {
        'post.title': post.title,
        'post.content': post.content ?? '',
        'post.board': String(post.boardId),
        'comments': (post.comments ?? []).join('\n---\n'),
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
      const errorMsg = error instanceof Error ? error.message : String(error)
      await this.db.insert(schema.v1AiUsageLogs).values({
        category: 'post_summary',
        targetId: postId,
        model: modelName,
        provider: providerName,
        inputTokens: 0,
        outputTokens: 0,
        latencyMs: Date.now() - startTime,
        success: false,
        errorMessage: errorMsg,
      })
      if (errorMsg === 'TOKEN_BUDGET_EXCEEDED')
        throw error
      return null
    }

    const latencyMs = Date.now() - startTime

    // 解析最终 JSON
    let parsed: Record<string, unknown>
    try {
      parsed = JSON.parse(fullContent) as Record<string, unknown>
    }
    catch {
      await this.db.insert(schema.v1AiUsageLogs).values({
        category: 'post_summary',
        targetId: postId,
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

    const cached = await this.getCachedSummary(postId)
    const values = {
      postId,
      summary: typeof parsed.summary === 'string' ? parsed.summary : null,
      keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints as string[] : null,
      dimensions: parsed.dimensions != null && typeof parsed.dimensions === 'object' ? parsed.dimensions as Record<string, number> : null,
      qualityLabel: typeof parsed.qualityLabel === 'string' ? parsed.qualityLabel : null,
      contentFingerprint: fingerprint,
      model: modelName,
      tokenUsage: 0,
    }

    if (cached) {
      await this.db.update(schema.v1AiSummaries)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(schema.v1AiSummaries.postId, postId))
    }
    else {
      await this.db.insert(schema.v1AiSummaries).values(values)
    }

    await this.db.insert(schema.v1AiUsageLogs).values({
      category: 'post_summary',
      targetId: postId,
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
