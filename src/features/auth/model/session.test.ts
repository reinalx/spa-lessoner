import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'
import { ApiError } from '@/shared/api/ApiError'
import { endSession, isSessionEnded, sessionQueryKey, type Session } from './session'

function apiError(status: number, code: string) {
  return new ApiError({ type: 'about:blank', title: 'Error', status, code })
}

describe('isSessionEnded', () => {
  it('accepts a missing and an expired session', () => {
    expect(isSessionEnded(apiError(401, 'UNAUTHENTICATED'))).toBe(true)
    expect(isSessionEnded(apiError(401, 'SESSION_EXPIRED'))).toBe(true)
  })

  it('rejects wrong credentials and other errors', () => {
    expect(isSessionEnded(apiError(401, 'INVALID_CREDENTIALS'))).toBe(false)
    expect(isSessionEnded(apiError(403, 'SESSION_EXPIRED'))).toBe(false)
    expect(isSessionEnded(new TypeError('Failed to fetch'))).toBe(false)
  })
})

describe('endSession', () => {
  it('stores why the session ended', () => {
    const queryClient = new QueryClient()
    queryClient.setQueryData<Session>(sessionQueryKey, { status: 'authenticated' })

    endSession(queryClient, 'logout')

    expect(queryClient.getQueryData(sessionQueryKey)).toEqual({
      status: 'anonymous',
      endedBy: 'logout',
    })
  })

  it('keeps the first reason when several requests report the end', () => {
    const queryClient = new QueryClient()
    queryClient.setQueryData<Session>(sessionQueryKey, { status: 'authenticated' })

    endSession(queryClient, 'logout')
    endSession(queryClient, 'expiry')

    expect(queryClient.getQueryData(sessionQueryKey)).toEqual({
      status: 'anonymous',
      endedBy: 'logout',
    })
  })
})
