import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { parse as parseDotenv } from 'dotenv'
import { defineConfig } from 'drizzle-kit'

function loadLocalEnvFiles() {
  const monorepoRoot = path.resolve(__dirname, '../..')
  const candidatePaths = [
    path.resolve(monorepoRoot, '.env.local'),
    path.resolve(monorepoRoot, '.env'),
    path.resolve(monorepoRoot, 'packages/db/.env.local'),
    path.resolve(monorepoRoot, 'packages/db/.env'),
  ]

  for (const filePath of candidatePaths) {
    if (!existsSync(filePath)) {
      continue
    }

    const parsed = parseDotenv(readFileSync(filePath))
    for (const [key, value] of Object.entries(parsed)) {
      const existingValue = process.env[key]
      if (existingValue !== undefined && existingValue.trim() !== '') {
        continue
      }

      process.env[key] = value
    }
  }
}

loadLocalEnvFiles()

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/schema/index.ts',
  out: './drizzle',
  strict: true,
  verbose: true,
  tablesFilter: ['v1_*'],
  dbCredentials: {
    url: process.env.DATABASE_URL ?? '',
  },
})
