import type { Entry, EntryPage } from '../api/entriesApi'
import { entriesQueryKeys } from './entriesQueryKeys'
import { entryListKey, flattenEntryPages } from './entryList'

export const PENDING_PAGE_SIZE = 50

export const pendingCountKey = [...entriesQueryKeys.all, 'pending', 'count'] as const

export const pendingListKey = entryListKey({ pending: true }, PENDING_PAGE_SIZE)

export function oldestFirst(pages: readonly EntryPage[]): Entry[] {
  return flattenEntryPages(pages).reverse()
}
