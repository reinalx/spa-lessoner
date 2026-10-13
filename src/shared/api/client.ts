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

const CSRF_COOKIE = 'XSRF-TOKEN'
const CSRF_HEADER = 'X-XSRF-TOKEN'
const MODIFYING_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE']

function readCookie(name: string): string | undefined {
  const prefix = `${name}=`
  const entry = document.cookie.split('; ').find((cookie) => cookie.startsWith(prefix))
  return entry && decodeURIComponent(entry.slice(prefix.length))
}

export const csrfHeader: Middleware = {
  onRequest({ request }) {
    const token = readCookie(CSRF_COOKIE)
    if (token && MODIFYING_METHODS.includes(request.method)) {
      request.headers.set(CSRF_HEADER, token)
    }
    return request
  },
}

// An absolute URL, because Request rejects relative ones outside the browser (tests run on jsdom).
export const apiClient = createClient<paths>({ baseUrl: `${window.location.origin}/api` })
apiClient.use(csrfHeader)
apiClient.use(throwOnError)
