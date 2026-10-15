import { describe, expect, it } from 'vitest'
import type { ClassSessionPage } from '../api/classSessionsApi'
import { classSession, classSessionOverview } from '../testing/classSessionHandlers'
import { flattenPages, groupByMonth, nextPageNumber } from './classSessionList'

const TIME_ZONE = 'Europe/Madrid'

const overviewOn = (month: number, day: number, id?: string) =>
  classSessionOverview({
    session: classSession({
      id: id ?? crypto.randomUUID(),
      startedAt: new Date(Date.UTC(2026, month - 1, day, 16)).toISOString(),
    }),
  })

const pageOf = (
  items: ClassSessionPage['items'],
  months: ClassSessionPage['months'],
  page = 0,
  totalPages = 1,
): ClassSessionPage => ({
  items,
  months,
  page,
  size: 20,
  totalElements: items.length,
  totalPages,
})

describe('flattenPages', () => {
  it('lists a class that shows up in two pages only once', () => {
    const repeated = overviewOn(10, 8, 'repeated')
    const pages = [
      pageOf([overviewOn(10, 9), repeated], [{ month: '2026-10', classCount: 3 }], 0, 2),
      pageOf([repeated, overviewOn(10, 7)], [{ month: '2026-10', classCount: 3 }], 1, 2),
    ]

    const { items } = flattenPages(pages)

    expect(items.map(({ session }) => session.id)).toContain('repeated')
    expect(items).toHaveLength(3)
  })

  it('keeps the latest total of each month', () => {
    const pages = [
      pageOf([overviewOn(10, 9)], [{ month: '2026-10', classCount: 3 }], 0, 2),
      pageOf([overviewOn(10, 7)], [{ month: '2026-10', classCount: 4 }], 1, 2),
    ]

    expect(flattenPages(pages).months).toEqual([{ month: '2026-10', classCount: 4 }])
  })
})

describe('groupByMonth', () => {
  it('groups the classes of a month that is split between two pages in one group, with the total of the server', () => {
    const pages = [
      pageOf([overviewOn(10, 9), overviewOn(10, 8)], [{ month: '2026-10', classCount: 4 }], 0, 2),
      pageOf(
        [overviewOn(10, 2), overviewOn(10, 1), overviewOn(9, 30)],
        [
          { month: '2026-10', classCount: 4 },
          { month: '2026-09', classCount: 2 },
        ],
        1,
        2,
      ),
    ]
    const { items, months } = flattenPages(pages)

    const groups = groupByMonth(items, months, TIME_ZONE)

    expect(groups.map(({ month, label, classCount }) => [month, label, classCount])).toEqual([
      ['2026-10', 'Octubre 2026', 4],
      ['2026-09', 'Septiembre 2026', 2],
    ])
    expect(groups.map(({ items: group }) => group.length)).toEqual([4, 1])
  })

  it('puts a class in the month of the time zone, not the one of UTC', () => {
    const lateOnTheLastDay = classSessionOverview({
      session: classSession({ startedAt: '2026-10-31T23:30:00Z' }),
    })

    const [group] = groupByMonth(
      [lateOnTheLastDay],
      [{ month: '2026-11', classCount: 1 }],
      TIME_ZONE,
    )

    expect(group?.month).toBe('2026-11')
  })

  it('never shows fewer classes than the ones it has', () => {
    const [group] = groupByMonth([overviewOn(10, 9), overviewOn(10, 8)], [], TIME_ZONE)

    expect(group?.classCount).toBe(2)
  })
})

describe('nextPageNumber', () => {
  it('asks for the next page while there are pages left', () => {
    expect(nextPageNumber(pageOf([], [], 0, 3))).toBe(1)
    expect(nextPageNumber(pageOf([], [], 1, 3))).toBe(2)
  })

  it('stops at the last page', () => {
    expect(nextPageNumber(pageOf([], [], 2, 3))).toBeUndefined()
  })
})
