import type { InfiniteData } from '@tanstack/react-query'
import type { Entry, EntryDetail, EntryPage } from '../api/entriesApi'

export interface EntryDetailView {
  entry: Entry
  classSession: EntryDetail['classSession'] | undefined
  // Null for an entry never reviewed; undefined until the detail arrives.
  review?: EntryDetail['review']
}

export function findCachedEntry(
  lists: readonly (readonly [unknown, InfiniteData<EntryPage> | undefined])[],
  id: string,
): Entry | undefined {
  for (const [, data] of lists) {
    const found = data?.pages.flatMap((page) => page.items).find((item) => item.id === id)
    if (found) return found
  }
  return undefined
}
