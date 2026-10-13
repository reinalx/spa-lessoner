import { useQuery } from '@tanstack/react-query'
import { checkSession } from '../api/authApi'
import { sessionQueryKey } from '../model/session'

export function useSession() {
  return useQuery({ queryKey: sessionQueryKey, queryFn: checkSession, staleTime: Infinity })
}
