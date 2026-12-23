import { formatMonth, monthKey } from '@/shared/format/month'
import type { PastTest, PastTestPage } from '../api/practiceProgressApi'

export interface PastTestMonth {
  month: string
  label: string
  testCount: number
  tests: PastTest[]
}

export function pastTestMonths(pages: readonly PastTestPage[], timeZone: string): PastTestMonth[] {
  const counts = new Map(
    pages.flatMap((page) => page.months).map(({ month, testCount }) => [month, testCount]),
  )
  const tests = new Map(pages.flatMap((page) => page.items).map((test) => [test.id, test]))
  const months = new Map<string, PastTestMonth>()

  for (const test of tests.values()) {
    const month = monthKey(test.finishedAt, timeZone)
    const group = months.get(month) ?? {
      month,
      label: formatMonth(month),
      testCount: counts.get(month) ?? 0,
      tests: [],
    }
    group.tests.push(test)
    months.set(month, group)
  }
  return [...months.values()]
}
