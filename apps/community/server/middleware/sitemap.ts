import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const SITEMAP_SUB_RE = /^\/sitemap-([\w-]+)\.xml$/u
const ALLOWED_NAMES = /^(?:static|posts|users|companies|taxonomy|posts-\d+|users-\d+)$/u
const SITEMAP_DIR = process.env.SITEMAP_DIR || join(process.cwd(), '../../data/sitemaps')

export default defineEventHandler(async (event) => {
  const pathname = getRequestURL(event).pathname
  const match = SITEMAP_SUB_RE.exec(pathname)
  if (!match)
    return

  const name = match[1]!
  if (!ALLOWED_NAMES.test(name)) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }

  const filePath = join(SITEMAP_DIR, `community/sitemap-${name}.xml`)
  try {
    const content = await readFile(filePath, 'utf-8')
    setResponseHeader(event, 'content-type', 'application/xml')
    setResponseHeader(event, 'cache-control', 'public, max-age=3600')
    return content
  }
  catch {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }
})
