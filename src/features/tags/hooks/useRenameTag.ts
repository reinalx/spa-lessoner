import { useMutation, useQueryClient } from '@tanstack/react-query'
import { isTagNotFound, renameTag } from '../api/tagsApi'
import { refreshTags, updateTags } from './tagsCache'

export function useRenameTag() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => renameTag(id, name),
    networkMode: 'always',
    onSuccess: (renamed) => {
      updateTags(queryClient, (tags) => tags.map((tag) => (tag.id === renamed.id ? renamed : tag)))
      refreshTags(queryClient)
    },
    onError: (error) => {
      if (isTagNotFound(error)) refreshTags(queryClient)
    },
  })
}
