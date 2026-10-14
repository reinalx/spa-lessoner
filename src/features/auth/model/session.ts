import type { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/ApiError'

export type SessionEnd = 'logout' | 'expiry'

export type Session = { status: 'authenticated' } | { status: 'anonymous'; endedBy?: SessionEnd }

export const sessionQueryKey = ['session'] as const

const SESSION_ENDED_CODES = ['UNAUTHENTICATED', 'SESSION_EXPIRED']

export function isSessionEnded(error: unknown): error is ApiError {
  return (
    error instanceof ApiError &&
    error.status === 401 &&
    error.code !== undefined &&
    SESSION_ENDED_CODES.includes(error.code)
  )
}

export function anonymousSession(error: ApiError): Session {
  return error.code === 'SESSION_EXPIRED'
    ? { status: 'anonymous', endedBy: 'expiry' }
    : { status: 'anonymous' }
}

export function endSession(queryClient: QueryClient, reason: SessionEnd): void {
  const current = queryClient.getQueryData<Session>(sessionQueryKey)
  if (current?.status === 'anonymous') return
  const ended: Session = { status: 'anonymous', endedBy: reason }
  queryClient.setQueryData(sessionQueryKey, ended)
}
