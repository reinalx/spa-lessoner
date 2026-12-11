import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getErrorsByTag, type MetricsQuery } from '../api/metricsApi'

export function useErrorsByTag(query: MetricsQuery) {
  return useQuery({
    queryKey: ['metrics', 'errors-by-tag', query],
    queryFn: () => getErrorsByTag(query),
    meta: { dependsOn: ['entries'] },
    placeholderData: keepPreviousData,
  })
}
