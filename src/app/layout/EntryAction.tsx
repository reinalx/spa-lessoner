import {
  classSessionFieldSlot,
  useRecordSavedEntry,
  useStartClassOnSave,
} from '@/features/class-sessions'
import { AddEntryButton } from '@/features/entries'

interface EntryActionProps {
  variant?: 'floating' | 'inline' | 'prominent'
  label?: string
}

export function EntryAction({ variant, label }: EntryActionProps) {
  const recordSavedEntry = useRecordSavedEntry()
  const startClassOnSave = useStartClassOnSave()

  return (
    <AddEntryButton
      variant={variant}
      label={label}
      renderClassField={classSessionFieldSlot}
      onSaved={recordSavedEntry}
      prepareClass={startClassOnSave}
    />
  )
}
