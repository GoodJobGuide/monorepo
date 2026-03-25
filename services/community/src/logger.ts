import process from 'node:process'

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
}

const currentLevel = LOG_LEVELS[(process.env.LOG_LEVEL as LogLevel) ?? 'info'] ?? LOG_LEVELS.info

function write(level: LogLevel, data: Record<string, unknown>) {
  if (LOG_LEVELS[level] < currentLevel)
    return
  const entry = {
    level,
    service: 'community',
    time: new Date().toISOString(),
    ...data,
  }
  process.stdout.write(`${JSON.stringify(entry)}\n`)
}

export const logger = {
  debug: (data: Record<string, unknown>) => write('debug', data),
  info: (data: Record<string, unknown>) => write('info', data),
  warn: (data: Record<string, unknown>) => write('warn', data),
  error: (data: Record<string, unknown>) => write('error', data),
}
