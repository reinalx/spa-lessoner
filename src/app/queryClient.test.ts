import { describe, expect, it } from 'vitest'
import { ApiError } from '@/shared/api/ApiError'
import { createQueryClient } from './queryClient'

function retryPolicy() {
  const retry = createQueryClient().getDefaultOptions().queries?.retry
  if (typeof retry !== 'function') {
    throw new Error('Expected a retry function')
  }
  return retry
}

function apiError(status: number) {
  return new ApiError({ type: 'about:blank', title: 'Error', status })
}

describe('createQueryClient retry policy', () => {
  it('does not retry client errors', () => {
    expect(retryPolicy()(0, apiError(404))).toBe(false)
  })

  it('retries server and network errors twice', () => {
    expect(retryPolicy()(0, apiError(503))).toBe(true)
    expect(retryPolicy()(1, new TypeError('Failed to fetch'))).toBe(true)
    expect(retryPolicy()(2, apiError(503))).toBe(false)
  })
})
