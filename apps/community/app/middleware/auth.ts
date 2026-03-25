export default defineNuxtRouteMiddleware(async (to) => {
  // SSR: check cookie presence — no localStorage/Pinia state available on server
  if (import.meta.server) {
    const sid = useCookie('gj_sid')
    if (!sid.value) {
      throw createError({ statusCode: 403, statusMessage: 'Login required' })
    }
    return
  }

  // Client: wait for auth store initialization, then check real login state
  const auth = useCommunityAuth()
  await auth.ensureLoaded()
  if (!auth.isLoggedIn.value) {
    auth.redirectToLogin(to.fullPath)
    return abortNavigation()
  }
})
