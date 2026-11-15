import { useImperativeHandle, useRef, type Ref, type SubmitEvent } from 'react'
import { Alert, Badge, Button } from '@/shared/ui'
import { TagPicker, type TagPickerHandle } from '@/features/tags'
import type { EntryField } from '../model/entryDraft'
import { missingToComplete, pendingNotice } from '../model/entryEdit'
import type { EntryEditor } from '../hooks/useEntryEditor'
import { EntryPhraseFields, type EntryPhraseFieldsHandle } from './EntryPhraseFields'
import styles from './EditEntryForm.module.css'

const NOTICES = {
  offline: 'Sin conexión. Los cambios no se han guardado, pero siguen aquí.',
  unexpected: 'No se han podido guardar los cambios. Inténtalo de nuevo.',
}

export type EditMode = 'edit' | 'complete'

export interface EditEntryFormHandle {
  focusField: (field: EntryField) => void
  focusInvalid: (field: EntryField) => void
  focusTags: () => void
}

interface EditEntryFormProps {
  ref?: Ref<EditEntryFormHandle>
  editor: EntryEditor
  explanationOpen: boolean
  onCancel: () => void
}

export function EditEntryForm({ ref, editor, explanationOpen, onCancel }: EditEntryFormProps) {
  const phrases = useRef<EntryPhraseFieldsHandle>(null)
  const tags = useRef<TagPickerHandle>(null)
  const { draft, errors, notice, saving } = editor
  const pending = pendingNotice(missingToComplete(draft))

  useImperativeHandle(ref, () => ({
    focusField: (field) => phrases.current?.focusField(field),
    focusInvalid: (field) => phrases.current?.focusInvalid(field),
    focusTags: () => tags.current?.focusFirst(),
  }))

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    void editor.submit()
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      {pending && (
        <div>
          <Badge tone="pending">{pending}</Badge>
        </div>
      )}
      <EntryPhraseFields
        ref={phrases}
        draft={draft}
        errors={errors}
        onChange={editor.change}
        explanationOpen={explanationOpen}
        tags={
          <TagPicker
            ref={tags}
            selectedIds={draft.tagIds}
            onChange={editor.changeTags}
            error={editor.tagsNotice ?? undefined}
          />
        }
      />
      {notice && <Alert icon={notice === 'offline' ? 'offline' : 'alert'}>{NOTICES[notice]}</Alert>}
      <div className={styles.actions}>
        <Button variant="secondary" size="large" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" size="large" loading={saving}>
          {saving ? 'Guardando…' : notice ? 'Reintentar' : 'Guardar cambios'}
        </Button>
      </div>
    </form>
  )
}
