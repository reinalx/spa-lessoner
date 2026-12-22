import { describe, expect, it } from 'vitest'
import { todayIn } from './deviceDate'

describe('todayIn', () => {
  it('is the calendar day of the time zone', () => {
    const now = new Date('2026-12-09T23:30:00Z')

    expect(todayIn('Europe/Madrid', now)).toBe('2026-12-10')
    expect(todayIn('UTC', now)).toBe('2026-12-09')
  })
})
