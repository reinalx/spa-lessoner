import { useMutation, useQueryClient } from '@tanstack/react-query'
import { logIn } from '../api/authApi'
import { sessionQueryKey, type Session } from '../model/session'

export function useLogIn() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: logIn,
    networkMode: 'always',
    onSuccess: () => {
      queryClient.setQueryData<Session>(sessionQueryKey, { status: 'authenticated' })
    },
  })
}
