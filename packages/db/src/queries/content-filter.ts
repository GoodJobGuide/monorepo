import type { DatabaseClient } from '../client'
import { and, eq, sql } from 'drizzle-orm'
import { v1SensitiveWordHits, v1SensitiveWords, v1SystemConfigs } from '../schema'

// ── Check if sensitive word filter is enabled (default: disabled) ──

export async function isSensitiveWordFilterEnabled(db: DatabaseClient): Promise<boolean> {
  const [row] = await db
    .select({ value: v1SystemConfigs.value })
    .from(v1SystemConfigs)
    .where(eq(v1SystemConfigs.key, 'sensitive_word_filter_enabled'))
  return row?.value === 'true'
}

// ── Load all active words (for building Aho-Corasick trie) ──

export interface SensitiveWordRecord {
  category: string
  word: string
}

export async function loadActiveSensitiveWords(db: DatabaseClient): Promise<SensitiveWordRecord[]> {
  return db
    .select({ word: v1SensitiveWords.word, category: v1SensitiveWords.category })
    .from(v1SensitiveWords)
    .where(eq(v1SensitiveWords.actived, true))
}

// ── Batch insert words (for seeding from txt files) ──

export async function batchInsertSensitiveWords(
  db: DatabaseClient,
  words: Array<{ word: string, category: string }>,
) {
  if (words.length === 0)
    return 0

  // Insert in chunks of 1000
  const CHUNK_SIZE = 1000
  let inserted = 0
  for (let i = 0; i < words.length; i += CHUNK_SIZE) {
    const chunk = words.slice(i, i + CHUNK_SIZE)
    await db
      .insert(v1SensitiveWords)
      .values(chunk.map(w => ({
        word: w.word,
        category: w.category,
        actived: true,
      })))
      .onConflictDoNothing()
    inserted += chunk.length
  }
  return inserted
}

// ── Record hit log ──

export async function recordSensitiveWordHits(
  db: DatabaseClient,
  hits: Array<{
    word: string
    category: string
    targetType: string
    targetId: string
    userId?: bigint | undefined
  }>,
) {
  if (hits.length === 0)
    return

  await db.insert(v1SensitiveWordHits).values(
    hits.map(h => ({
      word: h.word,
      category: h.category,
      targetType: h.targetType,
      targetId: h.targetId,
      userId: h.userId,
    })),
  )

  // Batch increment hit counts on the words table
  const uniqueWords = [...new Set(hits.map(h => h.word))]
  for (const word of uniqueWords) {
    await db
      .update(v1SensitiveWords)
      .set({ hitCount: sql`${v1SensitiveWords.hitCount} + 1` })
      .where(and(eq(v1SensitiveWords.word, word), eq(v1SensitiveWords.actived, true)))
  }
}

// ── Admin: toggle word active status ──

export async function toggleSensitiveWordActive(
  db: DatabaseClient,
  wordId: bigint,
  actived: boolean,
) {
  const [row] = await db
    .update(v1SensitiveWords)
    .set({ actived, updatedAt: new Date() })
    .where(eq(v1SensitiveWords.id, wordId))
    .returning()
  return row ?? null
}
