import { useMutation, useQueryClient } from '@tanstack/react-query'
import { logIn } from '../api/authApi'
import { sessionQueryKey, type Session } from '../model/session'
import { rememberSignedInUser } from '../model/signedInUser'

export function useLogIn() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: logIn,
    networkMode: 'always',
    onSuccess: (_, { username }) => {
      rememberSignedInUser(username)
      queryClient.setQueryData<Session>(sessionQueryKey, { status: 'authenticated' })
    },
  })
}
