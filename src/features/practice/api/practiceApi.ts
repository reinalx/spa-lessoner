import { apiClient } from '@/shared/api/client'
import type { components } from '@/shared/api/schema'

export type PracticeSummary = components['schemas']['PracticeSummary']

export async function getPracticeSummary(timeZone: string): Promise<PracticeSummary> {
  const { data } = await apiClient.GET('/practice/summary', { params: { query: { timeZone } } })
  if (!data) throw new Error('The practice API answered without a summary')
  return data
}
