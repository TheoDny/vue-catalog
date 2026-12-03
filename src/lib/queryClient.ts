import { QueryClient } from '@tanstack/vue-query'
import { ApiError } from '@/api/errors'

/**
 * Shared Vue Query client. Session cart mutations write `['cart']` here so
 * StorefrontLayout's badge updates without waiting for a layout remount.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false
        return failureCount < 2
      },
    },
  },
})
