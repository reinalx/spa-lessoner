import { describe, expect, it } from 'vitest'
import { ApiError } from '@/shared/api/ApiError'
import { finishFailure } from './finishFailure'

describe('finishFailure', () => {
  it('recognises a class that was already finished', () => {
    const error = new ApiError({
      type: 'about:blank',
      title: 'Conflict',
      status: 409,
      code: 'CLASS_SESSION_ALREADY_FINISHED',
    })

    expect(finishFailure(error)).toBe('alreadyFinished')
  })

  it('takes a network failure as offline', () => {
    expect(finishFailure(new TypeError('Failed to fetch'))).toBe('offline')
  })

  it('treats any other error as unexpected', () => {
    expect(finishFailure(new ApiError({ type: 'about:blank', title: 'Error', status: 500 }))).toBe(
      'unexpected',
    )
    expect(
      finishFailure(
        new ApiError({ type: 'about:blank', title: 'Conflict', status: 409, code: 'OTHER' }),
      ),
    ).toBe('unexpected')
  })
})
