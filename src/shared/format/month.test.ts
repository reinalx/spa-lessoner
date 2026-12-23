import { describe, expect, it } from 'vitest'
import { formatMonth, monthKey } from './month'

describe('formatMonth', () => {
  it.each([
    ['2026-10', 'Octubre 2026'],
    ['2026-09', 'Septiembre 2026'],
    ['2027-01', 'Enero 2027'],
  ])('writes %s as %s', (month, expected) => {
    expect(formatMonth(month)).toBe(expected)
  })
})

describe('monthKey', () => {
  it('uses the month of the time zone, not the one of the instant in UTC', () => {
    const startedAt = '2026-10-31T23:30:00Z'

    expect(monthKey(startedAt, 'UTC')).toBe('2026-10')
    expect(monthKey(startedAt, 'Europe/Madrid')).toBe('2026-11')
    expect(monthKey(startedAt, 'America/Bogota')).toBe('2026-10')
  })
})
