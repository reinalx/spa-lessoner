import { describe, expect, it } from 'vitest'
import { classSession, classSessionOverview } from '../testing/classSessionHandlers'
import { classSlot, pickerGroups } from './classPicker'

const at = (month: number, day: number, hours: number, minutes: number) =>
  new Date(2026, month, day, hours, minutes).toISOString()

const october = classSession({
  id: 'october',
  startedAt: at(9, 13, 18, 0),
  endedAt: at(9, 13, 19, 5),
})
const earlierOctober = classSession({
  id: 'earlier',
  startedAt: at(9, 8, 19, 30),
  endedAt: at(9, 8, 20, 28),
})
const september = classSession({
  id: 'september',
  startedAt: at(8, 25, 17, 0),
  endedAt: at(8, 25, 18, 0),
})

const page = (sessions: ReturnType<typeof classSession>[], index = 0) => ({
  items: sessions.map((session) => classSessionOverview({ session })),
  months: [],
  page: index,
  size: 20,
  totalElements: 3,
  totalPages: 2,
})

describe('pickerGroups', () => {
  it('groups the sessions by month in the order they arrive', () => {
    const groups = pickerGroups([page([october, earlierOctober, september])], 'UTC')

    expect(groups.map(({ label, sessions }) => [label, sessions.map(({ id }) => id)])).toEqual([
      ['Octubre 2026', ['october', 'earlier']],
      ['Septiembre 2026', ['september']],
    ])
  })

  it('adds the next page to its month without repeating a session', () => {
    const groups = pickerGroups([page([october]), page([october, earlierOctober], 1)], 'UTC')

    expect(groups).toHaveLength(1)
    expect(groups[0]?.sessions.map(({ id }) => id)).toEqual(['october', 'earlier'])
  })
})

describe('classSlot', () => {
  it('has the date and the time range', () => {
    expect(classSlot(october)).toBe('mar 13 oct · 18:00–19:05')
  })
})
