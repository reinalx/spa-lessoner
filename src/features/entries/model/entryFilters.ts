import type { EntryType } from '../api/entriesApi'
import type { EntryListCriteria } from './entryList'

export type PeriodPreset = 'week' | 'month' | 'threeMonths'
export type PeriodFilter =
  { preset: PeriodPreset } | { preset: 'custom'; from: string | null; to: string | null }

export const PERIOD_CHOICES = ['week', 'month', 'threeMonths', 'custom'] as const
export type PeriodChoice = (typeof PERIOD_CHOICES)[number]

export function periodFor(choice: PeriodChoice): PeriodFilter {
  return choice === 'custom' ? { preset: 'custom', from: null, to: null } : { preset: choice }
}

export const NO_CLASS_SESSION = 'none'
export const NO_TAG = 'none'

export interface EntryFilters {
  period: PeriodFilter | null
  type: EntryType | null
  tagIds: readonly string[]
  classSession: string | null
  pendingOnly: boolean
}

export type EntryFilterKey = 'period' | 'type' | 'tags' | 'classSession' | 'pending'

export const NO_FILTERS: EntryFilters = {
  period: null,
  type: null,
  tagIds: [],
  classSession: null,
  pendingOnly: false,
}

export function isPeriodActive(period: PeriodFilter | null): period is PeriodFilter {
  if (!period) return false
  return period.preset !== 'custom' || period.from !== null || period.to !== null
}

export function activeFilters(filters: EntryFilters): EntryFilterKey[] {
  const active: [EntryFilterKey, boolean][] = [
    ['period', isPeriodActive(filters.period)],
    ['type', filters.type !== null],
    ['tags', filters.tagIds.length > 0],
    ['classSession', filters.classSession !== null],
    ['pending', filters.pendingOnly],
  ]
  return active.filter(([, on]) => on).map(([key]) => key)
}

export function withoutFilter(filters: EntryFilters, key: EntryFilterKey): EntryFilters {
  switch (key) {
    case 'period':
      return { ...filters, period: null }
    case 'type':
      return { ...filters, type: null }
    case 'tags':
      return { ...filters, tagIds: [] }
    case 'classSession':
      return { ...filters, classSession: null }
    case 'pending':
      return { ...filters, pendingOnly: false }
  }
}

interface Day {
  year: number
  month: number
  day: number
}

function today(now: Date, timeZone: string): Day {
  const [year = 0, month = 1, day = 1] = new Intl.DateTimeFormat('en-CA', { timeZone })
    .format(now)
    .split('-')
    .map(Number)
  return { year, month, day }
}

function utc({ year, month, day }: Day): Date {
  return new Date(Date.UTC(year, month - 1, day))
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function addDays(day: Day, days: number): string {
  const date = utc(day)
  date.setUTCDate(date.getUTCDate() + days)
  return isoDay(date)
}

function lastDayOfMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

function periodRange(period: PeriodFilter, now: Date, timeZone: string) {
  if (period.preset === 'custom') return { from: period.from, to: period.to }
  const current = today(now, timeZone)
  switch (period.preset) {
    case 'week': {
      const sinceMonday = (utc(current).getUTCDay() + 6) % 7
      return { from: addDays(current, -sinceMonday), to: addDays(current, 6 - sinceMonday) }
    }
    case 'month':
      return {
        from: isoDay(utc({ ...current, day: 1 })),
        to: isoDay(utc({ ...current, day: lastDayOfMonth(current.year, current.month) })),
      }
    case 'threeMonths': {
      const start = new Date(Date.UTC(current.year, current.month - 4, 1))
      const year = start.getUTCFullYear()
      const month = start.getUTCMonth() + 1
      const day = Math.min(current.day, lastDayOfMonth(year, month))
      return { from: isoDay(utc({ year, month, day })), to: isoDay(utc(current)) }
    }
  }
}

export function toCriteria(filters: EntryFilters, now: Date, timeZone: string): EntryListCriteria {
  const criteria: EntryListCriteria = {}
  if (isPeriodActive(filters.period)) {
    const { from, to } = periodRange(filters.period, now, timeZone)
    if (from) criteria.occurredFrom = from
    if (to) criteria.occurredTo = to
    criteria.timeZone = timeZone
  }
  if (filters.type) criteria.type = filters.type
  const tagIds = filters.tagIds.filter((id) => id !== NO_TAG)
  if (tagIds.length) criteria.tagId = tagIds
  if (tagIds.length < filters.tagIds.length) criteria.untagged = true
  if (filters.classSession) criteria.classSession = filters.classSession
  if (filters.pendingOnly) criteria.pending = true
  return criteria
}

export function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone
}
