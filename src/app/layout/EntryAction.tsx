import { displayTitle, useActiveClassSession, useRecordSavedEntry } from '@/features/class-sessions'
import { AddEntryButton } from '@/features/entries'

export function EntryAction() {
  const { data: session } = useActiveClassSession()
  const recordSavedEntry = useRecordSavedEntry()

  return (
    <AddEntryButton
      destination={session ? { title: displayTitle(session) } : undefined}
      onSaved={recordSavedEntry}
    />
  )
}
