import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createTag } from '../api/tagsApi'
import { appendTag, refreshTags } from './tagsCache'
import { tagsQueryKeys } from './useTags'

// The picker appends the tag instead of asking for the list again, so no chip moves while choosing.
export function useCreateTag(from: 'picker' | 'screen') {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createTag,
    networkMode: 'always',
    onSuccess: ({ tag, recovered }) => {
      if (from === 'screen') {
        refreshTags(queryClient)
        return
      }
      appendTag(queryClient, tag)
      if (recovered) void queryClient.invalidateQueries({ queryKey: tagsQueryKeys.deleted })
    },
  })
}
