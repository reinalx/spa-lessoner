import { useMemo } from 'react'
import { useDebouncedValue } from '@/shared/ui'
import type { EntryFilters } from '../model/entryFilters'
import type { EntryListCriteria } from '../model/entryList'
import { SEARCH_DEBOUNCE_MS, searchQuery } from '../model/entrySearch'
import { useEntrySearch } from '../model/entrySearchStore'
import { useFilterCriteria } from './useFilterCriteria'

export function useSearchQuery(): string | undefined {
  const { text } = useEntrySearch()
  return searchQuery(useDebouncedValue(text, SEARCH_DEBOUNCE_MS))
}

export function useEntryCriteria(filters: EntryFilters): EntryListCriteria {
  const filterCriteria = useFilterCriteria(filters)
  const q = useSearchQuery()
  return useMemo(() => (q ? { ...filterCriteria, q } : filterCriteria), [filterCriteria, q])
}
