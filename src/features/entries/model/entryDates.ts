import { shortDate } from '@/shared/format/shortDate'
import { formatEntryTime } from './entryTime'

export interface DayGroup<T> {
  key: string
  label: string
  items: T[]
}

const pad = (value: number) => String(value).padStart(2, '0')

function dayKeyOf(date: Date): string {
  return `${date.getFullYear().toString()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function dayKey(occurredAt: string): string {
  return dayKeyOf(new Date(occurredAt))
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function relativeDay(occurredAt: string, now: Date): 'Hoy' | 'Ayer' | null {
  const key = dayKey(occurredAt)
  if (key === dayKeyOf(now)) return 'Hoy'
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  return key === dayKeyOf(yesterday) ? 'Ayer' : null
}

export function dayLabel(occurredAt: string, now: Date): string {
  return relativeDay(occurredAt, now) ?? capitalize(shortDate(new Date(occurredAt)))
}

export function tableDate(occurredAt: string, now: Date): string {
  const relative = relativeDay(occurredAt, now)
  return relative
    ? `${relative} ${formatEntryTime(occurredAt)}`
    : capitalize(shortDate(new Date(occurredAt)))
}

export function groupByDay<T extends { occurredAt: string }>(
  entries: readonly T[],
  now: Date,
): DayGroup<T>[] {
  const groups: DayGroup<T>[] = []
  for (const entry of entries) {
    const key = dayKey(entry.occurredAt)
    const last = groups.at(-1)
    if (last?.key === key) last.items.push(entry)
    else groups.push({ key, label: dayLabel(entry.occurredAt, now), items: [entry] })
  }
  return groups
}
