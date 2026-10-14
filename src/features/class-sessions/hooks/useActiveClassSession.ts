import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getActiveClassSession } from '../api/classSessionsApi'
import { activeClassSessionKey, type ClassSession } from '../model/classSession'

export function useActiveClassSession() {
  return useQuery({
    queryKey: activeClassSessionKey,
    queryFn: getActiveClassSession,
    staleTime: 30_000,
    meta: { dependsOn: ['entries'] },
  })
}

export function useAdoptActiveClassSession() {
  const queryClient = useQueryClient()
  return (session: ClassSession) => {
    queryClient.setQueryData<ClassSession | null>(activeClassSessionKey, session)
  }
}
