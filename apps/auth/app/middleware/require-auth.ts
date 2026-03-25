import { useAuthCenterStore } from '../stores/auth-center'

export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) {
    // SSR 阶段通过 cookie 判断：无 cookie 则直接 302 到登录页，
    // 避免渲染一个随后会被客户端重定向掉的页面
    const sid = useCookie('gj_sid')
    if (!sid.value) {
      return navigateTo({
        path: '/login',
        query: { redirect: to.fullPath },
      })
    }
    return
  }

  const auth = useAuthCenterStore()

  if (!auth.isLoggedIn) {
    return navigateTo({
      path: '/login',
      query: {
        redirect: to.fullPath,
      },
    })
  }
})
