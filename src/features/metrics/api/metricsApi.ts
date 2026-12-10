import { apiClient } from '@/shared/api/client'
import type { components, paths } from '@/shared/api/schema'

export type MetricsSummary = components['schemas']['MetricsSummary']
export type MetricsQuery = paths['/metrics/summary']['get']['parameters']['query']

export async function getMetricsSummary(query: MetricsQuery): Promise<MetricsSummary> {
  const { data } = await apiClient.GET('/metrics/summary', { params: { query } })
  if (!data) throw new Error('The metrics API answered without a summary')
  return data
}
