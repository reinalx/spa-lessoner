import { useQuery } from '@tanstack/react-query'
import { countPendingEntries } from '../api/entriesApi'
import { pendingCountKey } from '../model/pendingEntries'

export function usePendingCount() {
  return useQuery({
    queryKey: pendingCountKey,
    queryFn: countPendingEntries,
    staleTime: 30_000,
    select: ({ count }) => count,
  })
}
