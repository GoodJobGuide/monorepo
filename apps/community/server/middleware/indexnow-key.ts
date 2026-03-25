const INDEXNOW_KEY = process.env.INDEXNOW_KEY

export default defineEventHandler((event) => {
  if (!INDEXNOW_KEY)
    return

  if (getRequestURL(event).pathname === `/${INDEXNOW_KEY}.txt`) {
    setResponseHeader(event, 'content-type', 'text/plain')
    return INDEXNOW_KEY
  }
})
