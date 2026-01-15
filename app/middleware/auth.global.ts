export default defineNuxtRouteMiddleware((to) => {
  const authStore = useAuthStore()

  // Public routes that don't require authentication
  const publicRoutes = ['/login', '/forgot-password']

  if (publicRoutes.includes(to.path)) {
    // If already authenticated and trying to access login, redirect to home
    if (authStore.isAuthenticated) {
      return navigateTo('/')
    }
    return
  }

  // Check authentication for protected routes
  if (!authStore.isAuthenticated) {
    return navigateTo('/login')
  }
})
