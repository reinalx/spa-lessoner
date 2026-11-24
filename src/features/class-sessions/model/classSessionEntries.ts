import { entryKind, type Entry, type EntryKind } from '@/features/entries'
import type { ClassSessionEntries } from '../api/classSessionsApi'
import { classSessionsKey } from './classSession'

export function classSessionEntriesKey(id: string) {
  return [...classSessionsKey, id, 'entries'] as const
}

const COUNT_FIELDS = {
  error: 'errorCount',
  improvement: 'improvementCount',
} as const satisfies Record<EntryKind, keyof ClassSessionEntries>

export function withSavedEntry(data: ClassSessionEntries, entry: Entry): ClassSessionEntries {
  if (data.entries.some(({ id }) => id === entry.id)) return data
  const field = COUNT_FIELDS[entryKind(entry)]
  return { ...data, [field]: data[field] + 1, entries: [entry, ...data.entries] }
}

interface KindCounts {
  errorCount: number
  improvementCount: number
}

export function withKindChange<T extends KindCounts>(
  counts: T,
  previous: Entry | undefined,
  edited: Entry,
): T {
  if (!previous) return counts
  const from = entryKind(previous)
  const to = entryKind(edited)
  if (from === to) return counts
  return {
    ...counts,
    [COUNT_FIELDS[from]]: Math.max(0, counts[COUNT_FIELDS[from]] - 1),
    [COUNT_FIELDS[to]]: counts[COUNT_FIELDS[to]] + 1,
  }
}

const COUNT_LABELS = {
  error: ['error', 'errores'],
  improvement: ['mejora', 'mejoras'],
} as const satisfies Record<EntryKind, readonly [string, string]>

export function countWord(count: number, kind: EntryKind): string {
  const [singular, plural] = COUNT_LABELS[kind]
  return count === 1 ? singular : plural
}

export function countLabel(count: number, kind: EntryKind): string {
  return `${count.toString()} ${countWord(count, kind)}`
}
