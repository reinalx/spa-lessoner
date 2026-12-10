import { describe, expect, it } from 'vitest'
import { automaticComparison, days, presetRanges, rangesFor, todayIn, type Preset } from './periods'

const TODAY = '2026-12-10'

function range(from: string, to: string) {
  return { from, to }
}

describe('presetRanges', () => {
  it.each<[Preset, string, string, string, string]>([
    ['month', '2026-12-01', TODAY, '2026-11-01', '2026-11-10'],
    ['week', '2026-12-07', TODAY, '2026-11-30', '2026-12-03'],
    ['threeMonths', '2026-09-10', TODAY, '2026-06-10', '2026-09-09'],
    ['year', '2026-01-01', TODAY, '2025-01-01', '2025-12-10'],
  ])('compares %s with the same days of the previous one', (preset, from, to, cFrom, cTo) => {
    expect(presetRanges(preset, TODAY)).toEqual({
      period: range(from, to),
      comparison: range(cFrom, cTo),
    })
  })

  it('stops the previous month on its last day', () => {
    expect(presetRanges('month', '2027-03-31').comparison).toEqual(
      range('2027-02-01', '2027-02-28'),
    )
  })

  it('compares the 29th of February with the 28th of the year before', () => {
    expect(presetRanges('year', '2028-02-29').comparison).toEqual(
      range('2027-01-01', '2027-02-28'),
    )
  })

  it('has a week of a single day on Monday', () => {
    expect(presetRanges('week', '2026-12-07')).toEqual({
      period: range('2026-12-07', '2026-12-07'),
      comparison: range('2026-11-30', '2026-11-30'),
    })
  })

  it('has a whole week on Sunday', () => {
    expect(presetRanges('week', '2026-12-13').period).toEqual(range('2026-12-07', '2026-12-13'))
  })
})

describe('automaticComparison', () => {
  it('is the same number of days right before the period', () => {
    expect(automaticComparison(range('2026-12-01', TODAY))).toEqual(
      range('2026-11-21', '2026-11-30'),
    )
  })
})

describe('days', () => {
  it('counts both ends', () => {
    expect(days(range('2026-12-01', TODAY))).toBe(10)
  })
})

describe('todayIn', () => {
  it('is the calendar day of the time zone', () => {
    const now = new Date('2026-12-09T23:30:00Z')

    expect(todayIn('Europe/Madrid', now)).toBe(TODAY)
    expect(todayIn('UTC', now)).toBe('2026-12-09')
  })
})

describe('rangesFor', () => {
  it('keeps the dates of a custom choice', () => {
    const ranges = {
      period: range('2026-10-01', '2026-10-31'),
      comparison: range('2026-08-01', '2026-08-31'),
    }

    expect(rangesFor({ kind: 'custom', comparisonEdited: true, ...ranges }, TODAY)).toEqual(ranges)
  })
})
