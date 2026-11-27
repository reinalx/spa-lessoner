import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listEntries } from '../api/entriesApi'
import { entriesQueryKeys } from '../model/entriesQueryKeys'
import { entryListQuery, type EntryListCriteria } from '../model/entryList'
import { useLastDefined } from './useLastDefined'

export function useEntryCount(criteria: EntryListCriteria, known?: number): number | undefined {
  const query = useQuery({
    queryKey: [...entriesQueryKeys.all, 'count', criteria] as const,
    queryFn: () => listEntries(entryListQuery(criteria, 0, 1)),
    select: (page) => page.totalElements,
    placeholderData: keepPreviousData,
    enabled: known === undefined,
    staleTime: 30_000,
  })
  return useLastDefined(known ?? query.data)
}
