import { ApiError } from '@/shared/api/ApiError'
import { apiClient } from '@/shared/api/client'
import type { TagNameConflict, TagOverview } from '../model/tag'

function required<T>(data: T | undefined): T {
  if (data === undefined) throw new Error('The tags API answered without a body')
  return data
}

export async function listTags(): Promise<TagOverview[]> {
  const { data } = await apiClient.GET('/tags')
  return required(data)
}

export async function listDeletedTags(): Promise<TagOverview[]> {
  const { data } = await apiClient.GET('/tags/deleted')
  return required(data)
}

export async function createTag(name: string): Promise<{ tag: TagOverview; recovered: boolean }> {
  const { data, response } = await apiClient.POST('/tags', { body: { name } })
  return { tag: required<TagOverview>(data), recovered: response.status === 200 }
}

export async function renameTag(id: string, name: string): Promise<TagOverview> {
  const { data } = await apiClient.PATCH('/tags/{tagId}', {
    params: { path: { tagId: id } },
    body: { name },
  })
  return required(data)
}

export async function deleteTag(id: string): Promise<void> {
  try {
    await apiClient.DELETE('/tags/{tagId}', { params: { path: { tagId: id } } })
  } catch (error) {
    if (!isTagNotFound(error)) throw error
  }
}

export function isTagNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404 && error.code === 'TAG_NOT_FOUND'
}

export function nameConflict(error: unknown): (TagNameConflict & { deleted: boolean }) | undefined {
  if (!(error instanceof ApiError) || error.status !== 409) return undefined
  if (error.code !== 'TAG_NAME_IN_USE' && error.code !== 'TAG_NAME_DELETED') return undefined
  const { details } = error.problem as unknown as { details?: TagNameConflict }
  return details && { ...details, deleted: error.code === 'TAG_NAME_DELETED' }
}
