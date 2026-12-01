import { useEffect, useRef } from 'react'
import { DESKTOP_QUERY, Sheet, useMediaQuery } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import { useEntryCapture } from '../hooks/useEntryCapture'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { savedMessage } from '../model/savedMessage'
import { EntryForm, type EntryFormHandle } from './EntryForm'
import { EntryTypeHint } from './EntryTypeHint'
import { EntryTypeSelector } from './EntryTypeSelector'

interface NewEntrySheetProps {
  open: boolean
  instant?: boolean
  onClose: () => void
  renderClassField?: ClassFieldSlot
  onSaved?: (entry: Entry) => void
}

export function NewEntrySheet({
  open,
  instant,
  onClose,
  renderClassField,
  onSaved,
}: NewEntrySheetProps) {
  const form = useRef<EntryFormHandle>(null)
  const desktop = useMediaQuery(DESKTOP_QUERY)

  const capture = useEntryCapture({
    onInvalid: (field) => form.current?.focusInvalid(field),
    savedMessage,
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
      {...(desktop && {
        size: 'wide',
        showClose: false,
        headerAside: (
          <EntryTypeSelector
            value={capture.draft.type}
            onChange={capture.changeType}
            size="compact"
            disabled={capture.saving}
          />
        ),
        headerNote: capture.draft.type === 'IMPROVEMENT' && <EntryTypeHint />,
      })}
    >
      <EntryForm
        ref={form}
        capture={capture}
        layout={desktop ? 'dialog' : 'sheet'}
        renderClassField={renderClassField}
        onCancel={onClose}
      />
    </Sheet>
  )
}
