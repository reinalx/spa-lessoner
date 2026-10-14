import type { Entry } from '../api/entriesApi'

export type EntryKind = 'error' | 'improvement'

// Entries have no type until reinalx/spa-lessoner#10: this is the only place that decides it.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function entryKind(_entry: Entry): EntryKind {
  return 'error'
}
