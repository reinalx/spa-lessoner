import { useImperativeHandle, useRef, type Ref, type SubmitEvent } from 'react'
import { Alert, Badge, Button, Icon } from '@/shared/ui'
import { TagPicker, type TagPickerHandle } from '@/features/tags'
import type { Entry } from '../api/entriesApi'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import type { EntryField } from '../model/entryDraft'
import { missingToComplete, pendingNotice } from '../model/entryEdit'
import type { EntryEditor } from '../hooks/useEntryEditor'
import { EntryPhraseFields, type EntryPhraseFieldsHandle } from './EntryPhraseFields'
import { TypeAndClassRow } from './TypeAndClassRow'
import styles from './EditEntryForm.module.css'
import footer from './EntryForm.module.css'

const NOTICES = {
  offline: 'Sin conexión. Los cambios no se han guardado, pero siguen aquí.',
  unexpected: 'No se han podido guardar los cambios. Inténtalo de nuevo.',
  classInProgress:
    'Hay una clase en curso: podrás cambiar la clase de esta entrada cuando termine.',
  classNotFound: 'Esa clase ya no existe. Elige otra.',
}

export type EditMode = 'edit' | 'complete'

export interface EditEntryFormHandle {
  focusField: (field: EntryField) => void
  focusInvalid: (field: EntryField) => void
  focusTags: () => void
}

interface EditEntryFormProps {
  ref?: Ref<EditEntryFormHandle>
  id?: string
  entry: Entry
  editor: EntryEditor
  renderClassField?: ClassFieldSlot
  explanationOpen: boolean
  layout: 'sheet' | 'dialog'
  onCancel: () => void
  onDelete: () => void
}

export function EditEntryForm({
  ref,
  id,
  entry,
  editor,
  renderClassField,
  explanationOpen,
  layout,
  onCancel,
  onDelete,
}: EditEntryFormProps) {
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
    <form id={id} className={styles.form} onSubmit={submit} noValidate>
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
        afterPhrases={
          <TypeAndClassRow
            type={draft.type}
            onChangeType={editor.changeType}
            layout={layout}
            disabled={saving}
            classField={renderClassField?.({
              value: draft.classSessionId,
              onChange: editor.changeClass,
              mode: 'edit',
              entry,
              disabled: saving,
              layout,
            })}
          />
        }
        tags={
          <TagPicker
            ref={tags}
            entryTags={entry.tags}
            selectedIds={draft.tagIds}
            onChange={editor.changeTags}
            error={editor.tagsNotice ?? undefined}
          />
        }
      />
      {notice && <Alert icon={notice === 'offline' ? 'offline' : 'alert'}>{NOTICES[notice]}</Alert>}
      {layout === 'sheet' && (
        <div className={styles.actions}>
          <Button variant="secondary" size="large" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" size="large" loading={saving}>
            {saveLabel(editor)}
          </Button>
        </div>
      )}
      <button type="button" className={styles.delete} disabled={saving} onClick={onDelete}>
        <Icon name="trash" size={18} />
        Eliminar entrada
      </button>
    </form>
  )
}

function saveLabel({ saving, notice }: Pick<EntryEditor, 'saving' | 'notice'>): string {
  if (saving) return 'Guardando…'
  return notice ? 'Reintentar' : 'Guardar cambios'
}

interface EditEntryFormFooterProps {
  formId: string
  editor: EntryEditor
  onCancel: () => void
}

export function EditEntryFormFooter({ formId, editor, onCancel }: EditEntryFormFooterProps) {
  return (
    <div className={footer.footer}>
      <Button variant="secondary" className={footer.cancel} onClick={onCancel}>
        Cancelar
      </Button>
      <Button type="submit" form={formId} loading={editor.saving} className={footer.save}>
        {saveLabel(editor)}
      </Button>
    </div>
  )
}
