// PM2 ecosystem config — production environment
// Usage:
//   1. Build:  pnpm build
//   2. Start:  pm2 start ecosystem.prod.config.cjs
//   3. Reload: pm2 reload ecosystem.prod.config.cjs
//   4. Stop:   pm2 stop all
//   5. Logs:   pm2 logs
//   6. Monitor: pm2 monit

const fs = require('node:fs')
const path = require('node:path')

const ROOT = __dirname
const LINE_BREAK_RE = /\r?\n/

// Parse env file into a plain object
function parseEnvFile(filePath) {
  const env = {}
  if (!fs.existsSync(filePath))
    return env
  const lines = fs.readFileSync(filePath, 'utf8').split(LINE_BREAK_RE)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#'))
      continue
    const idx = trimmed.indexOf('=')
    if (idx <= 0)
      continue
    const key = trimmed.slice(0, idx).trim()
    let value = trimmed.slice(idx + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith('\'') && value.endsWith('\''))) {
      value = value.slice(1, -1)
    }
    env[key] = value
  }
  return env
}

// Root .env.production (DATABASE_URL, REDIS_URL, service ports, etc.)
const rootEnv = parseEnvFile(path.join(ROOT, '.env.production'))

const baseEnv = {
  NODE_ENV: 'production',
  ...rootEnv,
}

// NestJS backend services — use compiled dist/main.js
const services = [
  { name: 'gj-gateway', cwd: 'services/gateway', port: 14000 },
  { name: 'gj-auth-svc', cwd: 'services/auth', port: 14100 },
  { name: 'gj-community-svc', cwd: 'services/community', port: 14200 },
  { name: 'gj-oss', cwd: 'services/oss', port: 14400 },
  { name: 'gj-analyze-svc', cwd: 'services/analyze', port: 14500 },
  { name: 'gj-ai-svc', cwd: 'services/ai', port: 14700 },
  { name: 'gj-chat-svc', cwd: 'services/chat', port: 14800 },
]

// Nuxt SSR apps
const nuxtApps = [
  { name: 'gj-auth-web', cwd: 'apps/auth', port: 13100 },
  { name: 'gj-community-web', cwd: 'apps/community', port: 13200 },
]

module.exports = {
  apps: [
    // --- Backend Services (compiled TypeScript) ---
    ...services.map(svc => ({
      name: svc.name,
      cwd: path.join(ROOT, svc.cwd),
      script: 'dist/main.js',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      max_restarts: 10,
      restart_delay: 3000,
      max_memory_restart: '512M',
      env: {
        ...baseEnv,
        PORT: svc.port,
      },
    })),

    // --- Nuxt SSR Apps ---
    ...nuxtApps.map((app) => {
      const appEnv = parseEnvFile(path.join(ROOT, app.cwd, '.env.production'))
      return {
        name: app.name,
        cwd: path.join(ROOT, app.cwd),
        script: '.output/server/index.mjs',
        node_args: '--enable-source-maps',
        instances: 1,
        exec_mode: 'fork',
        autorestart: true,
        max_restarts: 10,
        restart_delay: 3000,
        max_memory_restart: '512M',
        env: {
          ...baseEnv,
          ...appEnv,
          HOST: '127.0.0.1',
          PORT: app.port,
          NITRO_PORT: app.port,
        },
      }
    }),
  ],
}
