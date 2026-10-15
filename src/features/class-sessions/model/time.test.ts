import { describe, expect, it } from 'vitest'
import {
  deviceTimeZone,
  describeStart,
  describeStartedLine,
  formatClockTime,
  formatDuration,
  formatClassStart,
  formatElapsed,
  formatMonth,
  formatTimeRange,
  monthKey,
} from './time'

const start = (hours: number, minutes = 0, day = 13) =>
  new Date(2026, 9, day, hours, minutes).toISOString()

describe('formatElapsed', () => {
  const startedAt = start(10)

  it.each([
    [0, '00:00'],
    [72, '01:12'],
    [27 * 60 + 5, '27:05'],
  ])('shows %i minutes as %s', (minutes, expected) => {
    expect(formatElapsed(startedAt, new Date(startedAt).getTime() + minutes * 60_000)).toBe(
      expected,
    )
  })

  it('never goes below zero when the device clock is behind the server', () => {
    expect(formatElapsed(startedAt, new Date(startedAt).getTime() - 90_000)).toBe('00:00')
  })
})

describe('describeStart', () => {
  const now = new Date(2026, 9, 13, 20, 0).getTime()

  it('says today', () => {
    expect(describeStart(start(18), now)).toBe('hoy a las 18:00')
  })

  it('says yesterday', () => {
    expect(describeStart(start(18, 5, 12), now)).toBe('ayer a las 18:05')
  })

  it('names the day when it is older', () => {
    expect(describeStart(start(18, 0, 11), now)).toBe('el dom 11 oct a las 18:00')
  })
})

describe('formatDuration', () => {
  it.each([
    [200, '3 h 20 min'],
    [180, '3 h'],
    [45, '45 min'],
    [0, '0 min'],
    [26 * 60 + 10, '26 h 10 min'],
    [65, '1 h 05 min'],
  ])('writes %i minutes as %s', (minutes, expected) => {
    expect(formatDuration(minutes * 60_000)).toBe(expected)
  })
})

describe('describeStartedLine', () => {
  const now = new Date(2026, 9, 13, 20, 0).getTime()

  it.each([
    [start(18), 'Empezó a las 18:00'],
    [start(18, 0, 12), 'Empezó ayer a las 18:00'],
    [start(18, 0, 10), 'Empezó el sáb 10 oct a las 18:00'],
  ])('writes %s as "%s"', (startedAt, expected) => {
    expect(describeStartedLine(startedAt, now)).toBe(expected)
  })
})

describe('formatClockTime', () => {
  it('writes the local time with two digits', () => {
    expect(formatClockTime(new Date(2026, 9, 13, 9, 5).toISOString())).toBe('09:05')
  })
})

describe('formatTimeRange', () => {
  const session = {
    startedAt: new Date(2026, 9, 13, 18, 0).toISOString(),
    endedAt: new Date(2026, 9, 13, 19, 5).toISOString(),
  }

  it.each([
    [65, 'mar 13 oct · 18:00–19:05 · 1 h 05 min'],
    [60, 'mar 13 oct · 18:00–19:05 · 1 h'],
    [45, 'mar 13 oct · 18:00–19:05 · 45 min'],
  ])('writes %i minutes as "%s"', (minutes, expected) => {
    expect(formatTimeRange(session, minutes)).toBe(expected)
  })
})

describe('formatClassStart', () => {
  it('writes the day and the local start time', () => {
    expect(formatClassStart(start(18, 0, 8))).toBe('jue 8 oct · 18:00')
  })
})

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

describe('deviceTimeZone', () => {
  it('is an IANA zone the server accepts', () => {
    expect(deviceTimeZone()).toMatch(/^[A-Za-z_]+(\/[A-Za-z_+-]+)*$/)
  })
})
