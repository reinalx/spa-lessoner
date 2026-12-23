import { apiClient } from '@/shared/api/client'
import type { components } from '@/shared/api/schema'

export type PracticeProgress = components['schemas']['PracticeProgress']
export type PracticeResults = components['schemas']['PracticeResults']
export type PastTest = components['schemas']['PracticeTestOverview']
export type PastTestPage = components['schemas']['PracticeTestPage']
export type PracticeEntry = components['schemas']['PracticeEntry']
export type PracticeEntryPage = components['schemas']['PracticeEntryPage']
export type EntryReview = components['schemas']['EntryReview']
export type PracticeEntryFilter = 'STRUGGLING' | 'MASTERED'

export const PAGE_SIZE = 20

function required<T>(data: T | undefined): T {
  if (data === undefined) throw new Error('The practice API answered without a body')
  return data
}

export async function getPracticeProgress(): Promise<PracticeProgress> {
  const { data } = await apiClient.GET('/practice/progress')
  return required(data)
}

export async function listPastTests(timeZone: string, page: number): Promise<PastTestPage> {
  const { data } = await apiClient.GET('/practice/tests', {
    params: { query: { timeZone, page, size: PAGE_SIZE } },
  })
  return required(data)
}

export async function listPracticeEntries(
  filter: PracticeEntryFilter,
  page: number,
): Promise<PracticeEntryPage> {
  const { data } = await apiClient.GET('/practice/entries', {
    params: { query: { filter, page, size: PAGE_SIZE } },
  })
  return required(data)
}
