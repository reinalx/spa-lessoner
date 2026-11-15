import { useEffect, useRef } from 'react'
import { Sheet } from '@/shared/ui'
import { EntryForm, type EntryFormHandle } from './EntryForm'

interface NewEntrySheetProps {
  open: boolean
  onClose: () => void
}

export function NewEntrySheet({ open, onClose }: NewEntrySheetProps) {
  const form = useRef<EntryFormHandle>(null)

  useEffect(() => {
    if (open) form.current?.focusFirstField()
  }, [open])

  return (
    <Sheet open={open} onClose={onClose} title="Nueva entrada">
      <EntryForm ref={form} />
    </Sheet>
  )
}
