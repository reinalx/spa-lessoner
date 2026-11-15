import { useQueryClient } from '@tanstack/react-query'
import type { Entry } from '@/features/entries'
import type { ClassSessionEntries, ClassSessionSummary } from '../api/classSessionsApi'
import { classSessionEntriesKey } from '../model/classSessionEntries'
import {
  classSessionSummaryKey,
  withEditedEntry,
  withPendingChange,
} from '../model/classSessionSummary'

export function useRecordEditedEntry(classSessionId: string) {
  const queryClient = useQueryClient()

  return (edited: Entry) => {
    const entriesKey = classSessionEntriesKey(classSessionId)
    const previous = queryClient
      .getQueryData<ClassSessionEntries>(entriesKey)
      ?.entries.find(({ id }) => id === edited.id)

    queryClient.setQueryData<ClassSessionEntries>(entriesKey, (data) =>
      data ? withEditedEntry(data, edited) : data,
    )
    queryClient.setQueryData<ClassSessionSummary>(classSessionSummaryKey(classSessionId), (data) =>
      data ? withPendingChange(data, previous, edited) : data,
    )
  }
}
