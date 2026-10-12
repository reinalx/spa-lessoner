import { http, HttpResponse } from 'msw'
import createClient from 'openapi-fetch'
import { describe, expect, it } from 'vitest'
import { server } from '@/shared/test/server'
import { ApiError } from './ApiError'
import { throwOnError } from './client'

interface ProbePaths {
  '/probe': {
    get: {
      responses: {
        200: { content: { 'application/json': { ok: boolean } } }
      }
    }
  }
}

const BASE_URL = 'http://localhost/api'

function probeClient() {
  const client = createClient<ProbePaths>({ baseUrl: BASE_URL })
  client.use(throwOnError)
  return client
}

describe('apiClient error handling', () => {
  it('returns the data of a successful response', async () => {
    server.use(http.get(`${BASE_URL}/probe`, () => HttpResponse.json({ ok: true })))

    const { data } = await probeClient().GET('/probe')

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

    const error = await probeClient()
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

    const error = await probeClient()
      .GET('/probe')
      .catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(502)
    expect((error as ApiError).code).toBeUndefined()
    expect((error as ApiError).fieldErrors).toEqual([])
  })
})
