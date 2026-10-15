import { describe, expect, it } from 'vitest'
import { ApiError } from '@/shared/api/ApiError'
import { saveFailure } from './saveFailure'

function apiError(
  status: number,
  code: string,
  errors?: { field: string; message: string }[],
  details?: Record<string, unknown>,
) {
  return new ApiError({ type: 'about:blank', title: 'Error', status, code, errors, details })
}

describe('saveFailure', () => {
  it('tells a network failure apart', () => {
    expect(saveFailure(new TypeError('Failed to fetch'))).toEqual({ kind: 'offline' })
  })

  it('lists the fields the server rejected', () => {
    const error = apiError(400, 'VALIDATION_ERROR', [
      { field: 'correctedText', message: 'must not be blank' },
      { field: 'color', message: 'unknown' },
    ])

    expect(saveFailure(error)).toEqual({ kind: 'invalid', fields: ['correctedText'] })
  })

  it('treats a validation error without known fields as unexpected', () => {
    expect(saveFailure(apiError(400, 'VALIDATION_ERROR'))).toEqual({ kind: 'unexpected' })
  })

  it('tells an entry that no longer exists apart from other 404s', () => {
    expect(saveFailure(apiError(404, 'ENTRY_NOT_FOUND'))).toEqual({ kind: 'notFound' })
  })

  it('lists the tags that no longer exist', () => {
    const error = apiError(404, 'TAG_NOT_FOUND', undefined, { tagIds: ['a', 'b'] })

    expect(saveFailure(error)).toEqual({ kind: 'tagNotFound', tagIds: ['a', 'b'] })
  })

  it.each([
    ['details', undefined],
    ['tagIds', {}],
    ['a list in tagIds', { tagIds: 'a' }],
  ])('reads no tags when the answer has no %s', (_case, details) => {
    expect(saveFailure(apiError(404, 'TAG_NOT_FOUND', undefined, details))).toEqual({
      kind: 'tagNotFound',
      tagIds: [],
    })
  })

  it('tells a class that has started or no longer exists apart', () => {
    expect(saveFailure(apiError(409, 'CLASS_SESSION_ALREADY_ACTIVE'))).toEqual({
      kind: 'classInProgress',
    })
    expect(saveFailure(apiError(404, 'CLASS_SESSION_NOT_FOUND'))).toEqual({
      kind: 'classNotFound',
    })
  })

  it('tells a reused key and an ended session apart', () => {
    expect(saveFailure(apiError(409, 'IDEMPOTENCY_KEY_REUSED'))).toEqual({ kind: 'keyReused' })
    expect(saveFailure(apiError(401, 'SESSION_EXPIRED'))).toEqual({ kind: 'sessionEnded' })
  })

  it('treats anything else as unexpected', () => {
    expect(saveFailure(apiError(500, 'INTERNAL_ERROR'))).toEqual({ kind: 'unexpected' })
    expect(saveFailure(apiError(403, 'ACCESS_DENIED'))).toEqual({ kind: 'unexpected' })
    expect(saveFailure(new Error('boom'))).toEqual({ kind: 'unexpected' })
  })
})
