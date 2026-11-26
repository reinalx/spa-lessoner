import type { Entry, EntryListQuery, EntryPage } from '../api/entriesApi'
import { entriesQueryKeys } from './entriesQueryKeys'

export const ENTRY_PAGE_SIZE = 20

export type EntryListCriteria = Pick<
  EntryListQuery,
  'pending' | 'occurredFrom' | 'occurredTo' | 'timeZone' | 'type' | 'tagId' | 'classSession' | 'q'
>

export function entryListKey(criteria: EntryListCriteria, size: number) {
  return [...entriesQueryKeys.all, 'list', { criteria, size }] as const
}

export function entryListQuery(
  criteria: EntryListCriteria,
  page: number,
  size: number,
): EntryListQuery {
  const given = Object.entries(criteria).filter(
    ([, value]) => !(Array.isArray(value) && !value.length),
  )
  return { ...Object.fromEntries(given), page, size }
}

export function differOnlyInSearch(a: EntryListCriteria, b: EntryListCriteria): boolean {
  return a.q !== b.q && JSON.stringify({ ...a, q: null }) === JSON.stringify({ ...b, q: null })
}

export function nextEntryPage(last: EntryPage): number | undefined {
  return last.page + 1 < last.totalPages ? last.page + 1 : undefined
}

export function flattenEntryPages(pages: readonly EntryPage[]): Entry[] {
  const seen = new Set<string>()
  const entries: Entry[] = []
  for (const entry of pages.flatMap((page) => page.items)) {
    if (seen.has(entry.id)) continue
    seen.add(entry.id)
    entries.push(entry)
  }
  return entries
}
