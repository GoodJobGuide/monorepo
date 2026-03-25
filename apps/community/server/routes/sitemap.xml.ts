import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const SITEMAP_DIR = process.env.SITEMAP_DIR || join(process.cwd(), '../../data/sitemaps')

export default defineEventHandler(async (event) => {
  const filePath = join(SITEMAP_DIR, 'community/sitemap.xml')
  try {
    const content = await readFile(filePath, 'utf-8')
    setResponseHeader(event, 'content-type', 'application/xml')
    setResponseHeader(event, 'cache-control', 'public, max-age=3600')
    return content
  }
  catch {
    throw createError({ statusCode: 404, statusMessage: 'Sitemap not generated yet' })
  }
})
