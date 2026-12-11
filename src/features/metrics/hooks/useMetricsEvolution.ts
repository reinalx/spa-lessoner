import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getMetricsEvolution, type EvolutionGranularity } from '../api/metricsApi'
import type { DayRange } from '../model/periods'

interface EvolutionRequest {
  period: DayRange
  granularity: EvolutionGranularity
  timeZone: string
}

export function useMetricsEvolution({ period, granularity, timeZone }: EvolutionRequest) {
  const query = { from: period.from, to: period.to, granularity, timeZone }
  return useQuery({
    queryKey: ['metrics', 'evolution', query],
    queryFn: () => getMetricsEvolution(query),
    meta: { dependsOn: ['entries'] },
    placeholderData: keepPreviousData,
  })
}
