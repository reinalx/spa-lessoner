import { afterEach, describe, expect, it, vi } from 'vitest'
import { isAskingIfStillInClass, readStillInClass, saveStillInClass } from './stillInClass'

const HOUR = 3_600_000
const startedAt = new Date(2026, 9, 13, 15, 10).toISOString()
const start = new Date(startedAt).getTime()

describe('isAskingIfStillInClass', () => {
  it('waits 3 hours from the start', () => {
    expect(isAskingIfStillInClass(startedAt, null, start + 3 * HOUR - 60_000)).toBe(false)
    expect(isAskingIfStillInClass(startedAt, null, start + 3 * HOUR)).toBe(true)
  })

  it('waits 3 hours from the last answer', () => {
    const confirmedAt = start + 3 * HOUR
    expect(isAskingIfStillInClass(startedAt, confirmedAt, confirmedAt + 3 * HOUR - 1)).toBe(false)
    expect(isAskingIfStillInClass(startedAt, confirmedAt, confirmedAt + 3 * HOUR)).toBe(true)
  })
})

describe('the answer in the device', () => {
  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('is remembered per class', () => {
    saveStillInClass('a', 1234)

    expect(readStillInClass('a')).toBe(1234)
    expect(readStillInClass('b')).toBeNull()
  })

  it('does not throw without storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    expect(() => {
      saveStillInClass('a', 1)
    }).not.toThrow()
    expect(readStillInClass('a')).toBeNull()
  })
})
