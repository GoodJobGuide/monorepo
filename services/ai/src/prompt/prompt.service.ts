import type { DatabaseClient } from '@goodjob/db'
import { schema } from '@goodjob/db'
import { Inject, Injectable } from '@nestjs/common'
import { and, eq, isNull } from 'drizzle-orm'
import { DATABASE_CLIENT } from '../common/constants'

const TEMPLATE_VAR_PATTERN = /\{\{(\w+(?:\.\w+)*)\}\}/gu

@Injectable()
export class PromptService {
  constructor(@Inject(DATABASE_CLIENT) private readonly db: DatabaseClient) {}

  /**
   * 按优先级获取模板
   * 1. 精确匹配 category + targetType='board' + targetId=boardId
   * 2. 通用默认 category + targetId IS NULL
   */
  async getTemplate(category: string, boardId?: bigint | null) {
    // 1. 精确匹配
    if (boardId != null) {
      const exact = await this.db.select()
        .from(schema.v1AiPromptTemplates)
        .where(and(
          eq(schema.v1AiPromptTemplates.category, category),
          eq(schema.v1AiPromptTemplates.targetType, 'board'),
          eq(schema.v1AiPromptTemplates.targetId, boardId),
          eq(schema.v1AiPromptTemplates.isActive, true),
        ))
        .limit(1)
      if (exact[0])
        return exact[0]
    }
    // 2. 通用默认
    const fallback = await this.db.select()
      .from(schema.v1AiPromptTemplates)
      .where(and(
        eq(schema.v1AiPromptTemplates.category, category),
        isNull(schema.v1AiPromptTemplates.targetId),
        eq(schema.v1AiPromptTemplates.isActive, true),
      ))
      .limit(1)
    return fallback[0] ?? null
  }

  /**
   * 替换模板变量 {{key}} → value
   * 支持嵌套 key 如 {{post.title}}
   */
  renderTemplate(template: string, variables: Record<string, string>): string {
    return template.replace(TEMPLATE_VAR_PATTERN, (_, key: string) => {
      return variables[key] ?? ''
    })
  }
}
