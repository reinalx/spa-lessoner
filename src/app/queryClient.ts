import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/ApiError'

const MAX_RETRIES = 2

/** Client errors (4xx) are not retried: repeating the same request would fail the same way. */
function shouldRetry(failureCount: number, error: Error): boolean {
  const isClientError = error instanceof ApiError && error.status < 500
  return !isClientError && failureCount < MAX_RETRIES
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: shouldRetry },
    },
  })
}
