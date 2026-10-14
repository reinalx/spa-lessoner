import { useImperativeHandle, useRef, type Ref, type SubmitEvent } from 'react'
import type { Entry } from '../api/entriesApi'
import { Button } from '@/shared/ui'
import { TagPicker, type TagPickerHandle } from '@/features/tags'
import { useEntryCapture } from '../hooks/useEntryCapture'
import { savedMessage } from '../model/savedMessage'
import { EntryNotice } from './EntryNotice'
import { EntryPhraseFields, type EntryPhraseFieldsHandle } from './EntryPhraseFields'
import styles from './EntryForm.module.css'

export interface EntryFormHandle {
  focusFirstField: () => void
}

interface EntryFormProps {
  ref?: Ref<EntryFormHandle>
  onSaved?: (entry: Entry) => void
}

export function EntryForm({ ref, onSaved }: EntryFormProps) {
  const phrases = useRef<EntryPhraseFieldsHandle>(null)
  const tags = useRef<TagPickerHandle>(null)

  const capture = useEntryCapture({
    onInvalid: (field) => phrases.current?.focusInvalid(field),
    savedMessage,
    onSaved: (entry) => {
      phrases.current?.closeExplanation()
      tags.current?.collapse()
      phrases.current?.focusField('originalText')
      onSaved?.(entry)
    },
  })

  useImperativeHandle(ref, () => ({
    focusFirstField: () => phrases.current?.focusField('originalText'),
  }))

  const { draft, errors, notice } = capture
  const failed = notice === 'offline' || notice === 'unexpected'

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    capture.save()
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <EntryPhraseFields
        ref={phrases}
        draft={draft}
        errors={errors}
        onChange={capture.change}
        tags={
          <TagPicker
            ref={tags}
            selectedIds={draft.tagIds}
            onChange={capture.changeTags}
            error={capture.tagsNotice ?? undefined}
          />
        }
      />
      {notice && <EntryNotice notice={notice} savedText={capture.savedText} />}
      <Button type="submit" size="large" fullWidth loading={capture.saving}>
        {capture.saving ? 'Guardando…' : failed ? 'Reintentar' : 'Guardar'}
      </Button>
    </form>
  )
}
