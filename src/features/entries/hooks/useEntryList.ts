import { useInfiniteQuery } from '@tanstack/react-query'
import { listEntries } from '../api/entriesApi'
import {
  ENTRY_PAGE_SIZE,
  differOnlyInSearch,
  entryListKey,
  entryListQuery,
  nextEntryPage,
  type EntryListCriteria,
} from '../model/entryList'

const NO_CRITERIA: EntryListCriteria = {}

export function useEntryList(criteria: EntryListCriteria = NO_CRITERIA) {
  return useInfiniteQuery({
    queryKey: entryListKey(criteria, ENTRY_PAGE_SIZE),
    queryFn: ({ pageParam }) => listEntries(entryListQuery(criteria, pageParam, ENTRY_PAGE_SIZE)),
    initialPageParam: 0,
    getNextPageParam: nextEntryPage,
    placeholderData: (previous, previousQuery) => {
      const previousKey = previousQuery?.queryKey.at(-1)
      const previousCriteria =
        typeof previousKey === 'object' && 'criteria' in previousKey
          ? previousKey.criteria
          : undefined
      return previousCriteria && differOnlyInSearch(previousCriteria, criteria)
        ? previous
        : undefined
    },
    staleTime: 30_000,
  })
}
