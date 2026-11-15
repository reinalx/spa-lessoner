import { describe, expect, it } from 'vitest'
import { isLoggedLate } from './loggedLate'

const finished = { endedAt: '2026-10-08T20:28:00.000Z' }

describe('isLoggedLate', () => {
  it('is true when the entry is after the end of the class', () => {
    expect(isLoggedLate('2026-10-13T18:14:00.000Z', finished)).toBe(true)
  })

  it('is false when the entry is before or at the end of the class', () => {
    expect(isLoggedLate('2026-10-08T20:21:00.000Z', finished)).toBe(false)
    expect(isLoggedLate(finished.endedAt, finished)).toBe(false)
  })

  it('is false for a class in progress', () => {
    expect(isLoggedLate('2026-10-13T18:14:00.000Z', { endedAt: null })).toBe(false)
  })
})
