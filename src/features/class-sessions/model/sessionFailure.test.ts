import { describe, expect, it } from 'vitest'
import { ApiError } from '@/shared/api/ApiError'
import { sessionFailure } from './sessionFailure'
import { classSession } from '../testing/classSessionHandlers'

describe('sessionFailure', () => {
  it('recognises a class already in progress and keeps it', () => {
    const activeSession = classSession({ title: 'Clase con Sarah' })
    const error = new ApiError({
      type: 'about:blank',
      title: 'Conflict',
      status: 409,
      code: 'CLASS_SESSION_ALREADY_ACTIVE',
      details: { activeSession },
    })

    expect(sessionFailure(error)).toEqual({ kind: 'alreadyActive', activeSession })
  })

  it('takes a network failure as offline', () => {
    expect(sessionFailure(new TypeError('Failed to fetch'))).toEqual({ kind: 'offline' })
  })

  it('treats any other error as unexpected', () => {
    const error = new ApiError({ type: 'about:blank', title: 'Error', status: 500 })

    expect(sessionFailure(error)).toEqual({ kind: 'unexpected' })
  })
})
