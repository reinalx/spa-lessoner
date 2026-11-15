import { useMutation, useQueryClient } from '@tanstack/react-query'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { registerEntry, type RegisterEntryRequest } from '../api/entriesApi'

interface Registration {
  request: RegisterEntryRequest
  idempotencyKey: string
}

export function useRegisterEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ request, idempotencyKey }: Registration) =>
      registerEntry(request, idempotencyKey),
    networkMode: 'always',
    onSuccess: () => {
      invalidateDependentQueries(queryClient, 'entries')
    },
  })
}
