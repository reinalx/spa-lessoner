import { useQuery } from '@tanstack/react-query'
import { listClassSessionEntries } from '../api/classSessionsApi'
import { classSessionEntriesKey } from '../model/classSessionEntries'

export function useClassSessionEntries(id: string) {
  return useQuery({
    queryKey: classSessionEntriesKey(id),
    queryFn: () => listClassSessionEntries(id),
    staleTime: 30_000,
    meta: { dependsOn: ['entries'] },
  })
}
