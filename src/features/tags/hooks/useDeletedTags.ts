import { useQuery } from '@tanstack/react-query'
import { listDeletedTags } from '../api/tagsApi'
import { tagsQueryKeys } from './useTags'

export function useDeletedTags(enabled: boolean) {
  return useQuery({ queryKey: tagsQueryKeys.deleted, queryFn: listDeletedTags, enabled })
}
