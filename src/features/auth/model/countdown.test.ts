import { describe, expect, it } from 'vitest'
import { formatCountdown, formatMinutes, lockMinutes } from './countdown'

describe('countdown', () => {
  it('formats the seconds left as m:ss', () => {
    expect(formatCountdown(900)).toBe('15:00')
    expect(formatCountdown(872)).toBe('14:32')
    expect(formatCountdown(40)).toBe('0:40')
    expect(formatCountdown(0)).toBe('0:00')
  })

  it('rounds the minutes up', () => {
    expect(lockMinutes(900)).toBe(15)
    expect(lockMinutes(872)).toBe(15)
    expect(lockMinutes(61)).toBe(2)
  })

  it('writes the minutes in singular or plural', () => {
    expect(formatMinutes(1)).toBe('1 minuto')
    expect(formatMinutes(15)).toBe('15 minutos')
  })
})
