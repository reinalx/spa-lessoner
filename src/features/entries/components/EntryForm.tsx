import { useImperativeHandle, useRef, type Ref, type SubmitEvent } from 'react'
import { Button } from '@/shared/ui'
import { TagPicker, type TagPickerHandle } from '@/features/tags'
import type { useEntryCapture } from '../hooks/useEntryCapture'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import type { EntryField } from '../model/entryDraft'
import { EntryNotice } from './EntryNotice'
import { EntryPhraseFields, type EntryPhraseFieldsHandle } from './EntryPhraseFields'
import { TypeAndClassRow } from './TypeAndClassRow'
import styles from './EntryForm.module.css'

type EntryCapture = ReturnType<typeof useEntryCapture>
type EntryFormLayout = 'sheet' | 'dialog'

export interface EntryFormHandle {
  focusFirstField: () => void
  focusInvalid: (field: EntryField) => void
  resetAfterSave: () => void
}

interface EntryFormProps {
  ref?: Ref<EntryFormHandle>
  id: string
  capture: EntryCapture
  layout: EntryFormLayout
  renderClassField?: ClassFieldSlot
}

export function EntryForm({ ref, id, capture, layout, renderClassField }: EntryFormProps) {
  const phrases = useRef<EntryPhraseFieldsHandle>(null)
  const tags = useRef<TagPickerHandle>(null)

  useImperativeHandle(ref, () => ({
    focusFirstField: () => phrases.current?.focusField('originalText'),
    focusInvalid: (field) => phrases.current?.focusInvalid(field),
    resetAfterSave: () => {
      phrases.current?.closeExplanation()
      tags.current?.collapse()
      phrases.current?.focusField('originalText')
    },
  }))

  const { draft, errors, notice } = capture
  const dialog = layout === 'dialog'

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    capture.save()
  }

  const noticeBanner = notice && <EntryNotice notice={notice} savedText={capture.savedText} />

  return (
    <form id={id} className={styles.form} onSubmit={submit} noValidate>
      <EntryPhraseFields
        ref={phrases}
        draft={draft}
        errors={errors}
        onChange={capture.change}
        afterPhrases={
          <TypeAndClassRow
            type={draft.type}
            onChangeType={capture.changeType}
            layout={layout}
            disabled={capture.saving}
            classField={renderClassField?.({
              value: draft.classSessionId,
              onChange: capture.changeClass,
              mode: 'new',
              disabled: capture.saving,
              layout,
            })}
          />
        }
        tagsWithExplanation={dialog}
        tags={
          <TagPicker
            ref={tags}
            selectedIds={draft.tagIds}
            onChange={capture.changeTags}
            error={capture.tagsNotice ?? undefined}
          />
        }
        beforeActions={dialog && noticeBanner}
      />
      {!dialog && noticeBanner}
    </form>
  )
}

interface EntryFormFooterProps {
  formId: string
  capture: EntryCapture
  layout: EntryFormLayout
  onCancel: () => void
}

export function EntryFormFooter({ formId, capture, layout, onCancel }: EntryFormFooterProps) {
  const failed = capture.notice === 'offline' || capture.notice === 'unexpected'
  const saveLabel = capture.saving ? 'Guardando…' : failed ? 'Reintentar' : 'Guardar'

  if (layout === 'sheet') {
    return (
      <Button type="submit" form={formId} size="large" fullWidth loading={capture.saving}>
        {saveLabel}
      </Button>
    )
  }

  return (
    <div className={styles.footer}>
      <Button variant="secondary" className={styles.cancel} onClick={onCancel}>
        Cancelar
      </Button>
      <Button
        type="submit"
        form={formId}
        title="Guardar (Enter)"
        loading={capture.saving}
        className={styles.save}
      >
        {saveLabel}
      </Button>
    </div>
  )
}
