import createClient, { type Middleware } from 'openapi-fetch'
import { ApiError } from './ApiError'
import type { paths } from './schema'

export const throwOnError: Middleware = {
  async onResponse({ response }) {
    if (!response.ok) {
      throw await ApiError.fromResponse(response)
    }
    return response
  },
}

export const apiClient = createClient<paths>({ baseUrl: '/api' })
apiClient.use(throwOnError)
