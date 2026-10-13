import { describe, expect, it } from 'vitest'
import { ApiError, type Problem } from '@/shared/api/ApiError'
import { loginFailure } from './loginFailure'

function apiError(status: number, extra: Partial<Problem> = {}) {
  return new ApiError({ type: 'about:blank', title: 'Error', status, ...extra })
}

describe('loginFailure', () => {
  it('recognises wrong credentials', () => {
    expect(loginFailure(apiError(401, { code: 'INVALID_CREDENTIALS' }))).toEqual({
      kind: 'invalid',
    })
  })

  it('recognises the lock with the seconds to wait', () => {
    const error = apiError(429, { code: 'LOGIN_LOCKED', details: { retryAfterSeconds: 900 } })

    expect(loginFailure(error)).toEqual({ kind: 'locked', retryAfterSeconds: 900 })
  })

  it('treats a network failure as offline', () => {
    expect(loginFailure(new TypeError('Failed to fetch'))).toEqual({ kind: 'offline' })
  })

  it('treats anything else as unexpected', () => {
    expect(loginFailure(apiError(500))).toEqual({ kind: 'unexpected' })
    expect(loginFailure(apiError(403, { code: 'ACCESS_DENIED' }))).toEqual({ kind: 'unexpected' })
    expect(loginFailure(apiError(429, { code: 'LOGIN_LOCKED' }))).toEqual({ kind: 'unexpected' })
  })
})
