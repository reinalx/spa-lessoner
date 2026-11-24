import type { Entry } from '../api/entriesApi'

export type EntryKind = 'error' | 'improvement'

export function entryKind(entry: Entry): EntryKind {
  return entry.type === 'IMPROVEMENT' ? 'improvement' : 'error'
}
