import { ApiError } from '@/shared/api/ApiError'
import type { components } from '@/shared/api/schema'
import type { ClassSession } from './classSession'

export type SessionFailure =
  | { kind: 'alreadyActive'; activeSession: ClassSession }
  | { kind: 'offline' }
  | { kind: 'unexpected' }

type AlreadyActiveProblem = components['schemas']['ClassSessionAlreadyActiveProblem']

export function sessionFailure(error: unknown): SessionFailure {
  if (
    error instanceof ApiError &&
    error.status === 409 &&
    error.code === 'CLASS_SESSION_ALREADY_ACTIVE'
  ) {
    const { details } = error.problem as AlreadyActiveProblem
    return { kind: 'alreadyActive', activeSession: details.activeSession }
  }
  return error instanceof TypeError ? { kind: 'offline' } : { kind: 'unexpected' }
}
