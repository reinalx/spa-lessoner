import { ApiError } from '@/shared/api/ApiError'

export type LoginFailure =
  | { kind: 'invalid' }
  | { kind: 'locked'; retryAfterSeconds: number }
  | { kind: 'offline' }
  | { kind: 'unexpected' }

export function loginFailure(error: unknown): LoginFailure {
  if (error instanceof ApiError) {
    if (error.status === 401 && error.code === 'INVALID_CREDENTIALS') {
      return { kind: 'invalid' }
    }
    const retryAfterSeconds = error.problem.details?.retryAfterSeconds
    if (error.status === 429 && typeof retryAfterSeconds === 'number') {
      return { kind: 'locked', retryAfterSeconds }
    }
  }
  return error instanceof TypeError ? { kind: 'offline' } : { kind: 'unexpected' }
}
