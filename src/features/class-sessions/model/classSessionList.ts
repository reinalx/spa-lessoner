import type {
  ClassSessionMonth,
  ClassSessionOverview,
  ClassSessionPage,
} from '../api/classSessionsApi'
import { classSessionsKey } from './classSession'
import { formatMonth, monthKey } from '@/shared/format/month'

export const PAGE_SIZE = 20

export function classSessionListKey(timeZone: string, size: number) {
  return [...classSessionsKey, 'list', { timeZone, size }] as const
}

export interface MonthGroup {
  month: string
  label: string
  classCount: number
  items: ClassSessionOverview[]
}

export function monthHeading({ label, classCount }: Pick<MonthGroup, 'label' | 'classCount'>) {
  return `${label} · ${classCount.toString()} ${classCount === 1 ? 'clase' : 'clases'}`
}

export function nextPageNumber(last: ClassSessionPage): number | undefined {
  return last.page + 1 < last.totalPages ? last.page + 1 : undefined
}

export function flattenPages(pages: readonly ClassSessionPage[]) {
  const seen = new Set<string>()
  const items: ClassSessionOverview[] = []
  for (const overview of pages.flatMap((page) => page.items)) {
    if (seen.has(overview.session.id)) continue
    seen.add(overview.session.id)
    items.push(overview)
  }
  const months = new Map<string, ClassSessionMonth>()
  for (const month of pages.flatMap((page) => page.months)) months.set(month.month, month)
  return { items, months: [...months.values()] }
}

export function groupByMonth(
  items: readonly ClassSessionOverview[],
  months: readonly ClassSessionMonth[],
  timeZone: string,
): MonthGroup[] {
  const totals = new Map(months.map(({ month, classCount }) => [month, classCount]))
  const groups = new Map<string, MonthGroup>()
  items.forEach((overview) => {
    const month = monthKey(overview.session.startedAt, timeZone)
    const group = groups.get(month) ?? {
      month,
      label: formatMonth(month),
      classCount: totals.get(month) ?? 0,
      items: [],
    }
    group.items.push(overview)
    groups.set(month, group)
  })
  return [...groups.values()].map((group) => ({
    ...group,
    classCount: Math.max(group.classCount, group.items.length),
  }))
}
