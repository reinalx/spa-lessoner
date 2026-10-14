import { http, HttpResponse } from 'msw'
import createClient, { type Middleware } from 'openapi-fetch'
import { afterEach, describe, expect, it } from 'vitest'
import { server } from '@/shared/test/server'
import { ApiError } from './ApiError'
import { csrfHeader, throwOnError } from './client'

interface ProbeResponses {
  responses: { 200: { content: { 'application/json': { ok: boolean } } } }
}

interface ProbePaths {
  '/probe': { get: ProbeResponses; post: ProbeResponses }
}

const BASE_URL = 'http://localhost/api'

function probeClient(...middleware: Middleware[]) {
  const client = createClient<ProbePaths>({ baseUrl: BASE_URL })
  client.use(...middleware)
  return client
}

describe('apiClient error handling', () => {
  it('returns the data of a successful response', async () => {
    server.use(http.get(`${BASE_URL}/probe`, () => HttpResponse.json({ ok: true })))

    const { data } = await probeClient(throwOnError).GET('/probe')

    expect(data).toEqual({ ok: true })
  })

  it('throws an ApiError with the problem the backend returned', async () => {
    server.use(
      http.get(`${BASE_URL}/probe`, () =>
        HttpResponse.json(
          {
            type: 'about:blank',
            title: 'Bad Request',
            status: 400,
            detail: 'The request is not valid',
            code: 'VALIDATION_ERROR',
            errors: [{ field: 'correctedText', message: 'must not be blank' }],
          },
          { status: 400, headers: { 'Content-Type': 'application/problem+json' } },
        ),
      ),
    )

    const error = await probeClient(throwOnError)
      .GET('/probe')
      .catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    const apiError = error as ApiError
    expect(apiError.status).toBe(400)
    expect(apiError.code).toBe('VALIDATION_ERROR')
    expect(apiError.message).toBe('The request is not valid')
    expect(apiError.fieldErrors).toEqual([{ field: 'correctedText', message: 'must not be blank' }])
  })

  it('builds a problem from the status when the error response is not a problem', async () => {
    server.use(
      http.get(
        `${BASE_URL}/probe`,
        () =>
          new HttpResponse('<html>Bad gateway</html>', { status: 502, statusText: 'Bad Gateway' }),
      ),
    )

    const error = await probeClient(throwOnError)
      .GET('/probe')
      .catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(502)
    expect((error as ApiError).code).toBeUndefined()
    expect((error as ApiError).fieldErrors).toEqual([])
  })
})

describe('csrfHeader', () => {
  afterEach(() => {
    document.cookie = 'XSRF-TOKEN=; max-age=0; path=/'
  })

  function captureCsrfHeader(method: 'get' | 'post') {
    let received: string | null = 'not-called'
    server.use(
      http[method](`${BASE_URL}/probe`, ({ request }) => {
        received = request.headers.get('X-XSRF-TOKEN')
        return HttpResponse.json({ ok: true })
      }),
    )
    return () => received
  }

  it('sends the token from the cookie on requests that modify', async () => {
    document.cookie = 'XSRF-TOKEN=abc%3D123; path=/'
    const header = captureCsrfHeader('post')

    await probeClient(csrfHeader).POST('/probe')

    expect(header()).toBe('abc=123')
  })

  it('does not send it on reads', async () => {
    document.cookie = 'XSRF-TOKEN=abc123; path=/'
    const header = captureCsrfHeader('get')

    await probeClient(csrfHeader).GET('/probe')

    expect(header()).toBeNull()
  })

  it('sends nothing when there is no cookie yet', async () => {
    const header = captureCsrfHeader('post')

    await probeClient(csrfHeader).POST('/probe')

    expect(header()).toBeNull()
  })
})
