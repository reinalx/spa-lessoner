import { useQueryClient, type InfiniteData } from '@tanstack/react-query'
import { useToast } from '@/shared/ui'
import type { Entry, EntryPage } from '../api/entriesApi'
import { pendingCountKey, pendingListKey } from '../model/pendingEntries'

function withoutEntry(data: InfiniteData<EntryPage, number>, id: string) {
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: page.items.filter((item) => item.id !== id),
      totalElements: Math.max(0, page.totalElements - 1),
    })),
  }
}

export function useRecordCompletedEntry() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return (saved: Entry) => {
    if (saved.pending) return
    queryClient.setQueryData<InfiniteData<EntryPage, number>>(pendingListKey, (data) =>
      data ? withoutEntry(data, saved.id) : data,
    )
    queryClient.setQueryData<{ count: number }>(pendingCountKey, (data) =>
      data ? { count: Math.max(0, data.count - 1) } : data,
    )
    toast.show({ message: 'Entrada completada', tone: 'success', icon: 'check' })
  }
}
