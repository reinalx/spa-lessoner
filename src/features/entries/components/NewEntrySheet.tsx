import { useEffect, useRef } from 'react'
import { Sheet } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { EntryForm, type EntryFormHandle } from './EntryForm'

interface NewEntrySheetProps {
  open: boolean
  onClose: () => void
  renderClassField?: ClassFieldSlot
  onSaved?: (entry: Entry) => void
}

export function NewEntrySheet({ open, onClose, renderClassField, onSaved }: NewEntrySheetProps) {
  const form = useRef<EntryFormHandle>(null)

  useEffect(() => {
    if (open) form.current?.focusFirstField()
    else form.current?.releaseClass()
  }, [open])

  return (
    <Sheet open={open} onClose={onClose} title="Nueva entrada">
      <EntryForm ref={form} onSaved={onSaved} renderClassField={renderClassField} />
    </Sheet>
  )
}
