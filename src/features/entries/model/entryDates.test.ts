import { describe, expect, it } from 'vitest'
import { dayLabel, groupByDay, tableDate } from './entryDates'

const now = new Date(2025, 9, 6, 20, 0)
const at = (day: number, hour: number, minute: number) =>
  new Date(2025, 9, day, hour, minute).toISOString()

describe('entry dates', () => {
  it('labels today, yesterday and older days', () => {
    expect(dayLabel(at(6, 18, 43), now)).toBe('Hoy')
    expect(dayLabel(at(5, 19, 5), now)).toBe('Ayer')
    expect(dayLabel(at(3, 10, 0), now)).toBe('Vie 3 oct')
  })

  it('writes the date of the table with the time only for today and yesterday', () => {
    expect(tableDate(at(6, 18, 43), now)).toBe('Hoy 18:43')
    expect(tableDate(at(5, 19, 5), now)).toBe('Ayer 19:05')
    expect(tableDate(at(3, 10, 0), now)).toBe('Vie 3 oct')
  })

  it('counts a quarter past midnight as today in the device time zone', () => {
    expect(dayLabel(at(6, 0, 30), now)).toBe('Hoy')
  })

  it('groups consecutive entries by day keeping the order received', () => {
    const entries = [
      { id: 'a', occurredAt: at(6, 18, 43) },
      { id: 'b', occurredAt: at(6, 18, 20) },
      { id: 'c', occurredAt: at(5, 19, 5) },
      { id: 'd', occurredAt: at(3, 9, 0) },
    ]

    const groups = groupByDay(entries, now)

    expect(groups.map(({ label, items }) => [label, items.map(({ id }) => id)])).toEqual([
      ['Hoy', ['a', 'b']],
      ['Ayer', ['c']],
      ['Vie 3 oct', ['d']],
    ])
  })
})
