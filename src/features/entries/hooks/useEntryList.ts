import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { listEntries } from '../api/entriesApi'
import {
  ENTRY_PAGE_SIZE,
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
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}
