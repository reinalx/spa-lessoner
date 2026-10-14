import { useEffect, useRef } from 'react'
import { Sheet } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import type { EntryDestination } from '../model/entryDestination'
import { ClassDestination } from './ClassDestination'
import { EntryForm, type EntryFormHandle } from './EntryForm'

interface NewEntrySheetProps {
  open: boolean
  onClose: () => void
  destination?: EntryDestination
  onSaved?: (entry: Entry) => void
}

export function NewEntrySheet({ open, onClose, destination, onSaved }: NewEntrySheetProps) {
  const form = useRef<EntryFormHandle>(null)

  useEffect(() => {
    if (open) form.current?.focusFirstField()
  }, [open])

  return (
    <Sheet open={open} onClose={onClose} title="Nueva entrada">
      {destination && <ClassDestination destination={destination} />}
      <EntryForm ref={form} onSaved={onSaved} />
    </Sheet>
  )
}
