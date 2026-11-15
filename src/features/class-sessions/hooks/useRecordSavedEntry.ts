import { useQueryClient } from '@tanstack/react-query'
import type { Entry } from '@/features/entries'
import type { ClassSessionEntries } from '../api/classSessionsApi'
import { classSessionEntriesKey, withSavedEntry } from '../model/classSessionEntries'

export function useRecordSavedEntry() {
  const queryClient = useQueryClient()

  return (entry: Entry) => {
    if (!entry.classSessionId) return
    queryClient.setQueryData<ClassSessionEntries>(
      classSessionEntriesKey(entry.classSessionId),
      (data) => (data ? withSavedEntry(data, entry) : data),
    )
  }
}
