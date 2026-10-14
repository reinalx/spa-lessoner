import { useMutation, useQueryClient } from '@tanstack/react-query'
import { registerEntry, type RegisterEntryRequest } from '../api/entriesApi'
import { entriesQueryKeys } from '../model/entriesQueryKeys'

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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: entriesQueryKeys.all }),
  })
}
