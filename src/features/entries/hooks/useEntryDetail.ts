import { useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query'
import type { ApiError } from '@/shared/api/ApiError'
import { getEntry, type EntryPage } from '../api/entriesApi'
import { entriesQueryKeys } from '../model/entriesQueryKeys'
import { findCachedEntry, type EntryDetailView } from '../model/entryDetail'

export function useEntryDetail(id: string) {
  const queryClient = useQueryClient()

  return useQuery<EntryDetailView, ApiError>({
    queryKey: entriesQueryKeys.detail(id),
    queryFn: () => getEntry(id),
    staleTime: 30_000,
    placeholderData: () => {
      const entry = findCachedEntry(
        queryClient.getQueriesData<InfiniteData<EntryPage>>({ queryKey: entriesQueryKeys.lists }),
        id,
      )
      return entry ? { entry, classSession: undefined } : undefined
    },
  })
}
