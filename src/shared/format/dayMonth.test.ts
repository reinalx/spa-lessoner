import { describe, expect, it } from 'vitest'
import { dayMonth } from './dayMonth'

describe('dayMonth', () => {
  it('shows the day and the short month, without the weekday', () => {
    expect(dayMonth(new Date(2026, 9, 1))).toBe('1 oct')
    expect(dayMonth(new Date(2026, 8, 30))).toBe('30 sept')
  })
})
