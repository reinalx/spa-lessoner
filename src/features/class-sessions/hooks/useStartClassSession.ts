import { useMutation, useQueryClient } from '@tanstack/react-query'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { startClassSession } from '../api/classSessionsApi'
import { activeClassSessionKey, type ClassSession } from '../model/classSession'

export function useStartClassSession() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: startClassSession,
    networkMode: 'always',
    onSuccess: (session) => {
      queryClient.setQueryData<ClassSession | null>(activeClassSessionKey, session)
      invalidateDependentQueries(queryClient, 'class-sessions')
    },
  })
}
