import { useEffect, useRef, useState } from 'react'
import { DESKTOP_QUERY, Sheet, useMediaQuery, useToast } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import { useDeleteEntry } from '../hooks/useDeleteEntry'
import { useEntryEditor } from '../hooks/useEntryEditor'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { draftFromEntry, missingToComplete } from '../model/entryEdit'
import { EntryTypeHint } from './EntryTypeHint'
import { EntryTypeSelector } from './EntryTypeSelector'
import { EditEntryForm, type EditEntryFormHandle, type EditMode } from './EditEntryForm'

interface EditEntrySheetProps {
  open?: boolean
  entry: Entry
  mode?: EditMode
  renderClassField?: ClassFieldSlot
  onMoved?: (saved: Entry, movedFrom: string | null) => void
  onClose: () => void
}

export function EditEntrySheet({
  open = true,
  entry,
  mode = 'edit',
  renderClassField,
  onMoved,
  onClose,
}: EditEntrySheetProps) {
  const toast = useToast()
  const deleteEntry = useDeleteEntry()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const form = useRef<EditEntryFormHandle>(null)
  const completing = mode === 'complete'
  const [missing] = useState(() => missingToComplete(draftFromEntry(entry)))
  const completingExplanation = completing && missing.includes('explanation')

  const editor = useEntryEditor(entry, {
    onInvalid: (field) => form.current?.focusInvalid(field),
    onUnchanged: onClose,
    onSaved: (saved, { completed, movedFrom }) => {
      if (movedFrom !== undefined && onMoved) {
        onClose()
        onMoved(saved, movedFrom)
        return
      }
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
    <Sheet
      open={open}
      onClose={close}
      title="Editar entrada"
      {...(desktop && {
        showClose: false,
        headerAside: (
          <EntryTypeSelector
            value={editor.draft.type}
            onChange={editor.changeType}
            size="compact"
            disabled={editor.saving}
          />
        ),
        headerNote: editor.draft.type === 'IMPROVEMENT' && <EntryTypeHint />,
      })}
    >
      <EditEntryForm
        ref={form}
        entry={entry}
        editor={editor}
        renderClassField={renderClassField}
        explanationOpen={completingExplanation || !!entry.explanation}
        typeInForm={!desktop}
        onCancel={close}
        onDelete={() => {
          onClose()
          deleteEntry(entry)
        }}
      />
    </Sheet>
  )
}
