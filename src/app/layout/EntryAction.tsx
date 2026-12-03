import {
  classSessionFieldSlot,
  useRecordSavedEntry,
  useStartClassOnSave,
} from '@/features/class-sessions'
import { AddEntryButton } from '@/features/entries'

export function EntryAction({ variant }: { variant?: 'floating' | 'inline' }) {
  const recordSavedEntry = useRecordSavedEntry()
  const startClassOnSave = useStartClassOnSave()

  return (
    <AddEntryButton
      variant={variant}
      renderClassField={classSessionFieldSlot}
      onSaved={recordSavedEntry}
      prepareClass={startClassOnSave}
    />
  )
}
