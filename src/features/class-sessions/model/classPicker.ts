import type { ClassSessionPage } from '../api/classSessionsApi'
import type { ClassSession } from './classSession'
import { flattenPages, groupByMonth } from './classSessionList'
import { formatTimeRange } from './time'

export interface PickerGroup {
  month: string
  label: string
  sessions: ClassSession[]
}

export function pickerGroups(pages: readonly ClassSessionPage[], timeZone: string): PickerGroup[] {
  const { items, months } = flattenPages(pages)
  return groupByMonth(items, months, timeZone).map(({ month, label, items: overviews }) => ({
    month,
    label,
    sessions: overviews.map(({ session }) => session),
  }))
}

export function classSlot(session: ClassSession): string {
  return formatTimeRange(session, null)
}
