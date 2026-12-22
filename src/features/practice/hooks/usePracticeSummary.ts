import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { deviceTimeZone } from '@/shared/format/deviceDate'
import { getPracticeSummary } from '../api/practiceApi'

interface Options {
  refetchOnMount?: 'always'
}

export function usePracticeSummary({ refetchOnMount }: Options = {}) {
  const timeZone = deviceTimeZone()

  return useQuery({
    queryKey: ['practice', 'summary', timeZone],
    queryFn: () => getPracticeSummary(timeZone),
    meta: { dependsOn: ['entries', 'class-sessions'] },
    staleTime: 30_000,
    placeholderData: keepPreviousData,
    refetchOnMount,
  })
}
