import { apiClient } from '@/shared/api/client'
import type { components, paths } from '@/shared/api/schema'

export type RegisterEntryRequest = components['schemas']['RegisterEntryRequest']
export type EditEntryRequest = components['schemas']['EditEntryRequest']
export type EntryType = components['schemas']['EntryType']
export type Entry = components['schemas']['Entry']
export type EntryDetail = components['schemas']['EntryDetail']
export type EntryPage = components['schemas']['EntryPage']
export type EntryHighlight = components['schemas']['EntryHighlight']
export type TextRange = components['schemas']['TextRange']
export type PendingEntryCount = components['schemas']['PendingEntryCount']
export type EntryListQuery = NonNullable<paths['/entries']['get']['parameters']['query']>

export async function registerEntry(
  request: RegisterEntryRequest,
  idempotencyKey: string,
): Promise<Entry> {
  const { data } = await apiClient.POST('/entries', {
    params: { header: { 'Idempotency-Key': idempotencyKey } },
    body: request,
  })
  if (!data) throw new Error('The entries API answered without an entry')
  return data
}

export async function editEntry(id: string, request: EditEntryRequest): Promise<Entry> {
  const { data } = await apiClient.PATCH('/entries/{id}', {
    params: { path: { id } },
    body: request,
  })
  if (!data) throw new Error('The entries API answered without an entry')
  return data
}

export async function listEntries(query: EntryListQuery): Promise<EntryPage> {
  const { data } = await apiClient.GET('/entries', { params: { query } })
  if (!data) throw new Error('The entries API answered without a page')
  return data
}

export async function countPendingEntries(): Promise<PendingEntryCount> {
  const { data } = await apiClient.GET('/entries/pending/count')
  if (!data) throw new Error('The entries API answered without a count')
  return data
}

export async function deleteEntry(id: string): Promise<void> {
  await apiClient.DELETE('/entries/{id}', { params: { path: { id } } })
}

export async function restoreEntry(id: string): Promise<Entry> {
  const { data } = await apiClient.POST('/entries/{id}/restore', { params: { path: { id } } })
  if (!data) throw new Error('The entries API answered without an entry')
  return data
}

export async function getEntry(id: string): Promise<EntryDetail> {
  const { data } = await apiClient.GET('/entries/{id}', { params: { path: { id } } })
  if (!data) throw new Error('The entries API answered without an entry')
  return data
}
