import { useEffect, useId, useRef } from 'react'
import { DESKTOP_QUERY, Sheet, useMediaQuery } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import { useEntryCapture } from '../hooks/useEntryCapture'
import type { ClassFieldSlot, PrepareClass } from '../model/classFieldSlot'
import { savedMessage } from '../model/savedMessage'
import { EntryForm, EntryFormFooter, type EntryFormHandle } from './EntryForm'

interface NewEntrySheetProps {
  open: boolean
  instant?: boolean
  onClose: () => void
  renderClassField?: ClassFieldSlot
  onSaved?: (entry: Entry) => void
  prepareClass?: PrepareClass
}

export function NewEntrySheet({
  open,
  instant,
  onClose,
  renderClassField,
  onSaved,
  prepareClass,
}: NewEntrySheetProps) {
  const form = useRef<EntryFormHandle>(null)
  const formId = useId()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const layout = desktop ? 'dialog' : 'sheet'

  const capture = useEntryCapture({
    onInvalid: (field) => form.current?.focusInvalid(field),
    savedMessage,
    prepareClass,
    onSaved: (entry) => {
      form.current?.resetAfterSave()
      onSaved?.(entry)
    },
  })
  const { releaseClass } = capture

  useEffect(() => {
    if (open) form.current?.focusFirstField()
    else releaseClass()
  }, [open, releaseClass])

  return (
    <Sheet
      open={open}
      instant={instant}
      onClose={onClose}
      title="Nueva entrada"
      {...(desktop && { size: 'wide', closeTitle: 'Cerrar (Esc)' })}
      footer={
        <EntryFormFooter formId={formId} capture={capture} layout={layout} onCancel={onClose} />
      }
    >
      <EntryForm
        ref={form}
        id={formId}
        capture={capture}
        layout={layout}
        renderClassField={renderClassField}
      />
    </Sheet>
  )
}
