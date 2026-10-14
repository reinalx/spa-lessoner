import { useEffect, useRef, useState } from 'react'
import { Sheet, useToast } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import { useEntryEditor } from '../hooks/useEntryEditor'
import { draftFromEntry, missingToComplete } from '../model/entryEdit'
import { EditEntryForm, type EditEntryFormHandle, type EditMode } from './EditEntryForm'

interface EditEntrySheetProps {
  entry: Entry
  mode?: EditMode
  onClose: () => void
}

export function EditEntrySheet({ entry, mode = 'edit', onClose }: EditEntrySheetProps) {
  const toast = useToast()
  const form = useRef<EditEntryFormHandle>(null)
  const completing = mode === 'complete'
  const [missing] = useState(() => missingToComplete(draftFromEntry(entry)))
  const completingExplanation = completing && missing.includes('explanation')

  const editor = useEntryEditor(entry, {
    onInvalid: (field) => form.current?.focusInvalid(field),
    onUnchanged: onClose,
    onSaved: (_saved, { completed }) => {
      toast.show({
        message: completed ? 'Entrada completada.' : 'Cambios guardados.',
        tone: 'success',
      })
      onClose()
    },
    onGone: () => {
      toast.show({ message: 'Esta entrada ya no existe.' })
      onClose()
    },
  })

  useEffect(() => {
    if (completingExplanation) form.current?.focusField('explanation')
    else if (completing && missing.includes('tags')) form.current?.focusTags()
    else form.current?.focusField('originalText')
  }, [completing, completingExplanation, missing])

  const close = () => {
    if (!editor.saving) onClose()
  }

  return (
    <Sheet open onClose={close} title="Editar entrada">
      <EditEntryForm
        ref={form}
        editor={editor}
        explanationOpen={completingExplanation || !!entry.explanation}
        onCancel={close}
      />
    </Sheet>
  )
}
