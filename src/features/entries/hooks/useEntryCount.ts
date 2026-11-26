import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { listEntries } from '../api/entriesApi'
import { entriesQueryKeys } from '../model/entriesQueryKeys'
import { entryListQuery, type EntryListCriteria } from '../model/entryList'

export function useEntryCount(criteria: EntryListCriteria, known?: number): number | undefined {
  const query = useQuery({
    queryKey: [...entriesQueryKeys.all, 'count', criteria] as const,
    queryFn: () => listEntries(entryListQuery(criteria, 0, 1)),
    select: (page) => page.totalElements,
    placeholderData: keepPreviousData,
    enabled: known === undefined,
    staleTime: 30_000,
  })
  const current = known ?? query.data
  const [last, setLast] = useState(current)
  if (current !== undefined && current !== last) setLast(current)
  return current ?? last
}
