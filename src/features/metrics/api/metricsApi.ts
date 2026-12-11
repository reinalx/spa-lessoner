import { apiClient } from '@/shared/api/client'
import type { components, paths } from '@/shared/api/schema'

export type MetricsSummary = components['schemas']['MetricsSummary']
export type MetricsQuery = paths['/metrics/summary']['get']['parameters']['query']
export type MetricsEvolution = components['schemas']['MetricsEvolution']
export type EvolutionPeriod = components['schemas']['EvolutionPeriod']
export type EvolutionGranularity = components['schemas']['EvolutionGranularity']
export type TrendBlock = components['schemas']['TrendBlock']
export type EvolutionQuery = paths['/metrics/evolution']['get']['parameters']['query']
export type ErrorsByTag = components['schemas']['ErrorsByTag']
export type TagErrors = components['schemas']['TagErrors']
export type TagTrend = components['schemas']['TagTrend']

export async function getMetricsSummary(query: MetricsQuery): Promise<MetricsSummary> {
  const { data } = await apiClient.GET('/metrics/summary', { params: { query } })
  if (!data) throw new Error('The metrics API answered without a summary')
  return data
}

export async function getMetricsEvolution(query: EvolutionQuery): Promise<MetricsEvolution> {
  const { data } = await apiClient.GET('/metrics/evolution', { params: { query } })
  if (!data) throw new Error('The metrics API answered without an evolution')
  return data
}

export async function getErrorsByTag(query: MetricsQuery): Promise<ErrorsByTag> {
  const { data } = await apiClient.GET('/metrics/errors-by-tag', { params: { query } })
  if (!data) throw new Error('The metrics API answered without the errors by tag')
  return data
}
