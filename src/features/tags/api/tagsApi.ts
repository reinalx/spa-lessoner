import { apiClient } from '@/shared/api/client'
import type { Tag } from '../model/tag'

export async function listTags(): Promise<Tag[]> {
  const { data } = await apiClient.GET('/tags')
  if (!data) throw new Error('The tags API answered without tags')
  return data
}
