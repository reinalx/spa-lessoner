import { useQuery } from '@tanstack/react-query'
import { listTags } from '../api/tagsApi'

export const tagsQueryKeys = {
  all: ['tags'] as const,
  deleted: ['tags', 'deleted'] as const,
}

export function useTags() {
  return useQuery({
    queryKey: tagsQueryKeys.all,
    queryFn: listTags,
    staleTime: Infinity,
    meta: { dependsOn: ['entries'] },
  })
}
