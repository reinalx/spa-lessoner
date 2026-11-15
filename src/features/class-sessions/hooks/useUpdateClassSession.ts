import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateClassSession, type UpdateClassSessionRequest } from '../api/classSessionsApi'
import { activeClassSessionKey, classSessionsKey, type ClassSession } from '../model/classSession'

export function useUpdateClassSession(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: UpdateClassSessionRequest) => updateClassSession(id, request),
    networkMode: 'always',
    onSuccess: (session) => {
      if (queryClient.getQueryData<ClassSession | null>(activeClassSessionKey)?.id === id) {
        queryClient.setQueryData<ClassSession | null>(activeClassSessionKey, session)
      }
      void queryClient.invalidateQueries({ queryKey: classSessionsKey })
    },
  })
}
