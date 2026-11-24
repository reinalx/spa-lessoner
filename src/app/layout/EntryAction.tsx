import { classSessionFieldSlot, useRecordSavedEntry } from '@/features/class-sessions'
import { AddEntryButton } from '@/features/entries'

export function EntryAction({ variant }: { variant?: 'floating' | 'inline' }) {
  const recordSavedEntry = useRecordSavedEntry()

  return (
    <AddEntryButton
      variant={variant}
      renderClassField={classSessionFieldSlot}
      onSaved={recordSavedEntry}
    />
  )
}
