import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteTag } from '../api/tagsApi'
import { refreshTags, updateTags } from './tagsCache'

export function useDeleteTag() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteTag,
    networkMode: 'always',
    onSuccess: (_, id) => {
      updateTags(queryClient, (tags) => tags.filter((tag) => tag.id !== id))
      refreshTags(queryClient)
    },
  })
}
