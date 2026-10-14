import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/shared/ui'
import { logOut } from '../api/authApi'
import { endSession } from '../model/session'

export function useLogOut() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: logOut,
    networkMode: 'always',
    onSuccess: () => {
      endSession(queryClient, 'logout')
    },
    onError: () => {
      toast.show({
        message: 'No se ha podido cerrar la sesión. Comprueba tu conexión e inténtalo de nuevo.',
        tone: 'error',
      })
    },
  })
}
