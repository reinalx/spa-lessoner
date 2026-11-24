import { useImperativeHandle, useRef, type Ref, type SubmitEvent } from 'react'
import { Button } from '@/shared/ui'
import { TagPicker, type TagPickerHandle } from '@/features/tags'
import type { useEntryCapture } from '../hooks/useEntryCapture'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import type { EntryField } from '../model/entryDraft'
import { EntryNotice } from './EntryNotice'
import { EntryPhraseFields, type EntryPhraseFieldsHandle } from './EntryPhraseFields'
import { EntryTypeHint } from './EntryTypeHint'
import { EntryTypeSelector } from './EntryTypeSelector'
import styles from './EntryForm.module.css'

export interface EntryFormHandle {
  focusFirstField: () => void
  focusInvalid: (field: EntryField) => void
  resetAfterSave: () => void
}

interface EntryFormProps {
  ref?: Ref<EntryFormHandle>
  capture: ReturnType<typeof useEntryCapture>
  layout: 'sheet' | 'dialog'
  renderClassField?: ClassFieldSlot
  onCancel: () => void
}

export function EntryForm({ ref, capture, layout, renderClassField, onCancel }: EntryFormProps) {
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
  const failed = notice === 'offline' || notice === 'unexpected'
  const saveLabel = capture.saving ? 'Guardando…' : failed ? 'Reintentar' : 'Guardar'

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    capture.save()
  }

  const classField = renderClassField?.({
    value: draft.classSessionId,
    onChange: capture.changeClass,
    mode: 'new',
    disabled: capture.saving,
  })
  const noticeBanner = notice && <EntryNotice notice={notice} savedText={capture.savedText} />

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      {!dialog && (
        <>
          <EntryTypeSelector
            value={draft.type}
            onChange={capture.changeType}
            size="large"
            disabled={capture.saving}
          />
          {draft.type === 'IMPROVEMENT' && <EntryTypeHint className={styles.hint} />}
          {classField}
        </>
      )}
      <EntryPhraseFields
        ref={phrases}
        draft={draft}
        errors={errors}
        onChange={capture.change}
        sideBySide={dialog}
        tagsWithExplanation={dialog}
        tags={
          <TagPicker
            ref={tags}
            selectedIds={draft.tagIds}
            onChange={capture.changeTags}
            error={capture.tagsNotice ?? undefined}
          />
        }
        beforeActions={
          dialog && (
            <>
              {classField}
              {noticeBanner}
            </>
          )
        }
        trailing={
          dialog && (
            <div className={styles.footer}>
              <Button variant="secondary" className={styles.cancel} onClick={onCancel}>
                Cancelar
              </Button>
              <Button type="submit" loading={capture.saving} className={styles.save}>
                {saveLabel}
                {!capture.saving && (
                  <kbd aria-hidden="true" className={styles.key}>
                    Enter
                  </kbd>
                )}
              </Button>
            </div>
          )
        }
      />
      {!dialog && noticeBanner}
      {!dialog && (
        <Button type="submit" size="large" fullWidth loading={capture.saving}>
          {saveLabel}
        </Button>
      )}
    </form>
  )
}
