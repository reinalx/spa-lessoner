import { classSessionFieldSlot, useRecordSavedEntry } from '@/features/class-sessions'
import { AddEntryButton } from '@/features/entries'

export function EntryAction() {
  const recordSavedEntry = useRecordSavedEntry()

  return <AddEntryButton renderClassField={classSessionFieldSlot} onSaved={recordSavedEntry} />
}
