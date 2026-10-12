import createClient, { type Middleware } from 'openapi-fetch'
import { ApiError } from './ApiError'
import type { paths } from './schema'

/** Every non-2xx response becomes an [ApiError], so callers (and TanStack Query) only see data or a throw. */
export const throwOnError: Middleware = {
  async onResponse({ response }) {
    if (!response.ok) {
      throw await ApiError.fromResponse(response)
    }
    return response
  },
}

/** Typed client for the Lessoner API. Types come from the contract: run `npm run api:sync` after it changes. */
export const apiClient = createClient<paths>({ baseUrl: '/api' })
apiClient.use(throwOnError)
