import { useQuery } from '@tanstack/react-query'
import { getClassSessionSummary } from '../api/classSessionsApi'
import { classSessionSummaryKey } from '../model/classSessionSummary'

export function useClassSessionSummary(id: string) {
  return useQuery({
    queryKey: classSessionSummaryKey(id),
    queryFn: () => getClassSessionSummary(id),
    staleTime: 30_000,
    meta: { dependsOn: ['entries'] },
  })
}
