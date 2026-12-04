import type { QueryClient } from '@tanstack/react-query'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import type { TagOverview } from '../model/tag'
import { tagsQueryKeys } from './useTags'

export function updateTags(
  queryClient: QueryClient,
  update: (tags: TagOverview[]) => TagOverview[],
): void {
  queryClient.setQueryData<TagOverview[]>(tagsQueryKeys.all, (tags) => tags && update(tags))
}

export function appendTag(queryClient: QueryClient, tag: TagOverview): void {
  updateTags(queryClient, (tags) => (tags.some(({ id }) => id === tag.id) ? tags : [...tags, tag]))
}

export function refreshTags(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: tagsQueryKeys.all })
  invalidateDependentQueries(queryClient, 'entries')
}
