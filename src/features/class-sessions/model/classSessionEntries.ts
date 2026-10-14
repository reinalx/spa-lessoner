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
