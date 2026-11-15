import { useMutation } from '@tanstack/react-query'
import { editEntry, type EditEntryRequest } from '../api/entriesApi'

interface Edit {
  id: string
  request: EditEntryRequest
}

export function useEditEntry() {
  return useMutation({
    mutationFn: ({ id, request }: Edit) => editEntry(id, request),
    networkMode: 'always',
  })
}
