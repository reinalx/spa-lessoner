import { apiClient } from '@/shared/api/client'
import type { components } from '@/shared/api/schema'

export type RegisterEntryRequest = components['schemas']['RegisterEntryRequest']
export type EditEntryRequest = components['schemas']['EditEntryRequest']
export type Entry = components['schemas']['Entry']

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
