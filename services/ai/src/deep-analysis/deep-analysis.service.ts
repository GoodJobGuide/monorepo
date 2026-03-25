import type { DatabaseClient } from '@goodjob/db'
import type { Redis } from 'ioredis'
import type { LlmProvider } from '../llm/llm.interface'
import type { SearchProvider, SearchResult } from './search/search.interface'
import { getPostForAiSummary, getSystemConfigValue, schema } from '@goodjob/db'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { eq } from 'drizzle-orm'
import { DATABASE_CLIENT, REDIS_CLIENT } from '../common/constants'
import { applyLocaleToPrompt } from '../common/locale'
import { computeFingerprint } from '../common/utils'
import { LLM_PROVIDER } from '../llm/llm.interface'
import { PromptService } from '../prompt/prompt.service'
import { SEARCH_PROVIDER } from './search/search.interface'

/** 需要进行网络搜索的板块 ID 集合 */
const SEARCH_ENABLED_BOARDS = new Set([2, 3, 4, 5, 8])

/** 秘密树洞 / 吐槽灌水 — 跳过搜索 */
const SEARCH_SKIP_BOARDS = new Set([11, 20])

const BRACKET_PATTERN = /[【[（(]([^\]】）)]{2,20})[】\]）)]/u
const JOB_TITLE_PATTERN = /(?:岗位|职位|职务|职称)[：:]?\s*([^\s，,。.]{2,10})/u
const CITY_PATTERN = /(?:在|位于|坐落于|地点|城市)[：:]?\s*([^\s，,。.]{2,4}[市省区])/u

export interface DeepAnalysisEvent {
  type: 'status' | 'searching' | 'source' | 'verification' | 'done' | 'error'
  data: Record<string, unknown>
}

@Injectable()
export class DeepAnalysisService {
  private readonly logger = new Logger(DeepAnalysisService.name)

  constructor(
    @Inject(DATABASE_CLIENT) private readonly db: DatabaseClient,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    @Inject(LLM_PROVIDER) private readonly llm: LlmProvider,
    @Inject(SEARCH_PROVIDER) private readonly searchProvider: SearchProvider,
    @Inject(PromptService) private readonly promptService: PromptService,
  ) {}

  /** 获取缓存的深度分析结果 */
  async getCachedAnalysis(postId: string) {
    const rows = await this.db.select()
      .from(schema.v1AiDeepAnalyses)
      .where(eq(schema.v1AiDeepAnalyses.postId, postId))
      .limit(1)
    return rows[0] ?? null
  }

  /** 计算内容指纹（与 SummaryService 保持一致） */
  computeFingerprint(
    content: string,
    updatedAt: string,
    commentCount: number,
    lastCommentAt: string | null,
  ): string {
    const raw = `${content}|${updatedAt}|${commentCount}|${lastCommentAt ?? 'none'}`
    return computeFingerprint(raw)
  }

  /** 检查用户每日频率限制，超限抛 Error('RATE_LIMITED') */
  async checkRateLimit(userId: string): Promise<void> {
    const date = new Date().toISOString().slice(0, 10)
    const key = `ai:rate:${userId}:${date}`
    const current = await this.redis.incr(key)
    if (current === 1) {
      await this.redis.expire(key, 86400)
    }
    const limitStr = await getSystemConfigValue(this.db, 'ai_user_deep_limit') ?? '10'
    const limit = Number(limitStr)
    if (current > limit) {
      throw new Error('RATE_LIMITED')
    }
  }

  /** 根据板块构建搜索查询列表 */
  buildSearchQueries(
    post: { title: string, content: string | null, boardId: bigint | null },
  ): string[] {
    const boardId = Number(post.boardId ?? 0)
    const title = post.title ?? ''
    const content = post.content ?? ''

    // 从标题和内容中提取关键词的简单工具
    const extractCompanyName = (): string => {
      // 常见中文公司名模式：标题第一个【】内，或标题开头词组
      const bracketMatch = BRACKET_PATTERN.exec(title)
      if (bracketMatch?.[1])
        return bracketMatch[1]!
      // 取标题前 8 个字符作为公司名近似
      return title.slice(0, 8).trim()
    }

    const extractJobTitle = (): string => {
      const jobMatch = JOB_TITLE_PATTERN.exec(content)
      if (jobMatch?.[1])
        return jobMatch[1]!
      return title.slice(0, 6).trim()
    }

    const extractCity = (): string => {
      const cityMatch = CITY_PATTERN.exec(content)
      if (cityMatch?.[1])
        return cityMatch[1]!
      return ''
    }

    const extractMainTopic = (): string => {
      // 取标题前 15 个字符作为主题
      return title.slice(0, 15).trim()
    }

    const currentYear = new Date().getFullYear()

    switch (boardId) {
      case 2: { // 公司点评
        const company = extractCompanyName()
        return [
          `${company} 新闻`,
          `${company} 招聘`,
          `${company} 裁员 ${currentYear}`,
        ]
      }
      case 3: { // 薪酬福利
        const jobTitle = extractJobTitle()
        const city = extractCity()
        return [
          `${jobTitle} ${city} 薪资报告 ${currentYear}`.trim(),
          `${jobTitle} 平均工资 招聘数据`,
        ]
      }
      case 4: { // 面试经验
        const company = extractCompanyName()
        return [
          `${company} 面试流程`,
          `${company} 面试题 面经`,
        ]
      }
      case 5: { // 避雷提醒
        const company = extractCompanyName()
        return [
          `${company} 劳动纠纷 投诉`,
          `${company} 处罚 违规 拖欠工资`,
        ]
      }
      case 8: { // 问答互助
        const topic = extractMainTopic()
        return [
          `${topic} 专业解答`,
          `${topic} 相关规定 政策`,
        ]
      }
      default: {
        // 11（秘密树洞）、20（吐槽灌水）及未知板块均不搜索
        return []
      }
    }
  }

  /**
   * 主流程：深度分析并通过回调发送 SSE 事件
   * onEvent 接收结构化事件，由 Router 层转换为 SSE 格式写出
   */
  async analyzeAndSave(
    postId: string,
    userId: string,
    onChunk: (chunk: string) => void,
    onEvent: (event: DeepAnalysisEvent) => void,
    locale?: string,
  ): Promise<void> {
    // 1. 加载帖子
    onEvent({ type: 'status', data: { message: 'loading_post' } })
    const post = await getPostForAiSummary(this.db, postId)
    if (!post) {
      onEvent({ type: 'error', data: { error: 'NOT_FOUND', message: '帖子不存在' } })
      return
    }

    // 2. 计算指纹，检查缓存
    const fingerprint = this.computeFingerprint(
      post.content ?? '',
      String(post.updatedAt),
      post.commentCount,
      post.lastCommentAt ? String(post.lastCommentAt) : null,
    )

    onEvent({ type: 'status', data: { message: 'checking_cache' } })
    const cached = await this.getCachedAnalysis(postId)
    if (cached && cached.contentFingerprint === fingerprint) {
      onEvent({ type: 'done', data: { cached: true, result: cached } })
      return
    }

    // 3. 频率限制检查
    onEvent({ type: 'status', data: { message: 'checking_rate_limit' } })
    try {
      await this.checkRateLimit(userId)
    }
    catch (error) {
      if (error instanceof Error && error.message === 'RATE_LIMITED') {
        onEvent({ type: 'error', data: { error: 'RATE_LIMITED', message: '今日深度分析次数已达上限' } })
        return
      }
      throw error
    }

    // 4. 确定板块策略并执行搜索
    const boardId = Number(post.boardId ?? 0)
    const boardStrategy = SEARCH_SKIP_BOARDS.has(boardId)
      ? 'skip'
      : SEARCH_ENABLED_BOARDS.has(boardId)
        ? 'search'
        : 'skip'

    const allSearchResults: SearchResult[] = []

    if (boardStrategy === 'search') {
      const queries = this.buildSearchQueries(post)
      onEvent({ type: 'status', data: { message: 'searching', queryCount: queries.length } })

      for (const query of queries) {
        onEvent({ type: 'searching', data: { query } })
        try {
          const results = await this.searchProvider.search(query, 3)
          for (const result of results) {
            allSearchResults.push(result)
            onEvent({ type: 'source', data: { url: result.url, title: result.title, snippet: result.snippet } })
          }
        }
        catch (error) {
          this.logger.warn(`Search failed for query "${query}": ${error instanceof Error ? error.message : String(error)}`)
        }
      }
    }

    // 5. 组装 prompt
    onEvent({ type: 'status', data: { message: 'analyzing' } })
    const template = await this.promptService.getTemplate('post_deep_analysis', post.boardId)

    const searchSection = allSearchResults.length > 0
      ? allSearchResults.map((r, i) =>
          `[来源${i + 1}] ${r.title}\nURL: ${r.url}\n${r.snippet}`,
        ).join('\n\n')
      : '（无网络搜索结果）'

    const systemPrompt = applyLocaleToPrompt(template?.systemPrompt ?? this.getDefaultSystemPrompt(), locale ?? 'zh-CN')
    const userPromptTemplate = template?.userPromptTemplate ?? this.getDefaultUserPromptTemplate()
    const userPrompt = this.promptService.renderTemplate(userPromptTemplate, {
      'post.title': post.title,
      'post.content': post.content ?? '',
      'post.board': String(post.boardId),
      'comments': (post.comments ?? []).join('\n---\n'),
      'search_results': searchSection,
    })

    // 6. 流式调用 LLM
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
      const latencyMs = Date.now() - startTime
      const errorMsg = error instanceof Error ? error.message : String(error)
      await this.db.insert(schema.v1AiUsageLogs).values({
        category: 'post_deep_analysis',
        targetId: postId,
        model: modelName,
        provider: providerName,
        inputTokens: 0,
        outputTokens: 0,
        latencyMs,
        success: false,
        errorMessage: errorMsg,
      })
      if (errorMsg === 'TOKEN_BUDGET_EXCEEDED') {
        onEvent({ type: 'error', data: { error: 'TOKEN_BUDGET_EXCEEDED', message: '今日 Token 预算已用完' } })
      }
      else {
        onEvent({ type: 'error', data: { error: 'LLM_FAILED', message: '分析生成失败' } })
      }
      return
    }

    const latencyMs = Date.now() - startTime

    // 7. 解析 LLM 输出（尝试解析 JSON，否则当作纯文本）
    let parsed: Record<string, unknown>
    try {
      parsed = JSON.parse(fullContent) as Record<string, unknown>
    }
    catch {
      // 输出不是合法 JSON，包装成简单对象
      parsed = { analysis: fullContent }
    }

    // 8. 提取 verification 字段
    interface VerificationItem {
      point: string
      result: 'confirmed' | 'partially_confirmed' | 'unconfirmed' | 'contradicted'
      evidence: string
    }
    const verification = Array.isArray(parsed.verification)
      ? (parsed.verification as VerificationItem[])
      : []

    // 发出 verification 事件
    for (const item of verification) {
      onEvent({ type: 'verification', data: { point: item.point, result: item.result, evidence: item.evidence } })
    }

    // 9. 写入 DB（upsert）
    const values = {
      postId,
      requestedBy: BigInt(userId),
      searchResults: allSearchResults,
      verification: verification.length > 0 ? verification : null,
      credibilityScore: typeof parsed.credibilityScore === 'number' ? parsed.credibilityScore : undefined,
      boardStrategy,
      contentFingerprint: fingerprint,
      model: modelName,
      tokenUsage: 0,
    }

    if (cached) {
      await this.db.update(schema.v1AiDeepAnalyses)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(schema.v1AiDeepAnalyses.postId, postId))
    }
    else {
      await this.db.insert(schema.v1AiDeepAnalyses).values(values)
    }

    // 10. 记录使用日志
    await this.db.insert(schema.v1AiUsageLogs).values({
      category: 'post_deep_analysis',
      targetId: postId,
      model: modelName,
      provider: providerName,
      inputTokens: 0,
      outputTokens: 0,
      latencyMs,
      success: true,
    })

    onEvent({ type: 'done', data: { cached: false, result: values } })
  }

  private getDefaultSystemPrompt(): string {
    return `你是一个专业的职场信息分析师。请根据帖子内容和提供的网络搜索结果，对帖子中的关键信息进行深度分析和验证。
输出格式为 JSON，包含以下字段：
- analysis: 综合分析文字
- verification: 数组，每项包含 point（关键观点）、result（confirmed/partially_confirmed/unconfirmed/contradicted）、evidence（佐证或反证摘要）
- credibilityScore: 可信度评分 0-100
- summary: 一句话总结`
  }

  private getDefaultUserPromptTemplate(): string {
    return `## 帖子信息
板块 ID: {{post.board}}
标题: {{post.title}}
正文:
{{post.content}}

## 评论
{{comments}}

## 网络搜索结果
{{search_results}}

请对帖子中的关键陈述进行逐条验证，结合搜索结果给出可信度评分和深度分析。`
  }
}
