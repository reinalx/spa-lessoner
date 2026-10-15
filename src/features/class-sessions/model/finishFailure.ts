import { ApiError } from '@/shared/api/ApiError'

export type FinishFailure = 'alreadyFinished' | 'offline' | 'unexpected'

export function finishFailure(error: unknown): FinishFailure {
  if (
    error instanceof ApiError &&
    error.status === 409 &&
    error.code === 'CLASS_SESSION_ALREADY_FINISHED'
  ) {
    return 'alreadyFinished'
  }
  return error instanceof TypeError ? 'offline' : 'unexpected'
}
