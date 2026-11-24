import { useId, useImperativeHandle, useRef, type Ref, type SubmitEvent } from 'react'
import { Button, Icon } from '@/shared/ui'
import { TagPicker, type TagPickerHandle } from '@/features/tags'
import type { Entry } from '../api/entriesApi'
import { useEntryCapture } from '../hooks/useEntryCapture'
import { EntryNotice } from './EntryNotice'
import { EntryTypeHint } from './EntryTypeHint'
import { EntryTypeSelector } from './EntryTypeSelector'
import { EntryPhraseFields, type EntryPhraseFieldsHandle } from './EntryPhraseFields'
import styles from './InlineEntryForm.module.css'

const DRAFT_SLOT = 'class-session'
const SAVED_TEXT = 'Guardada. Ya puedes apuntar la siguiente.'

export interface InlineEntryFormHandle {
  focus: () => void
}

interface InlineEntryFormProps {
  ref?: Ref<InlineEntryFormHandle>
  hint: string
  onSaved?: (entry: Entry) => void
}

export function InlineEntryForm({ ref, hint, onSaved }: InlineEntryFormProps) {
  const titleId = useId()
  const phrases = useRef<EntryPhraseFieldsHandle>(null)
  const tags = useRef<TagPickerHandle>(null)

  const capture = useEntryCapture({
    draftSlot: DRAFT_SLOT,
    savedMessage: () => SAVED_TEXT,
    onInvalid: (field) => phrases.current?.focusInvalid(field),
    onSaved: (entry) => {
      phrases.current?.closeExplanation()
      phrases.current?.focusField('originalText')
      onSaved?.(entry)
    },
  })

  useImperativeHandle(ref, () => ({ focus: () => phrases.current?.focusField('originalText') }))

  const { draft, errors, notice } = capture
  const failed = notice === 'offline' || notice === 'unexpected'

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    capture.save()
  }

  return (
    <form className={styles.form} aria-labelledby={titleId} onSubmit={submit} noValidate>
      <div className={styles.header}>
        <div className={styles.heading}>
          <h2 id={titleId} className={styles.title}>
            Nueva entrada
          </h2>
          <EntryTypeSelector
            value={draft.type}
            onChange={capture.changeType}
            size="compact"
            disabled={capture.saving}
          />
        </div>
        {notice === 'saved' ? (
          <span role="status" className={styles.saved}>
            <Icon name="check" size={16} strokeWidth={2.5} />
            {capture.savedText ?? SAVED_TEXT}
          </span>
        ) : (
          <span className={styles.hint}>
            <span className={styles.dot} aria-hidden="true" />
            {hint}
          </span>
        )}
      </div>
      {draft.type === 'IMPROVEMENT' && <EntryTypeHint className={styles.typeHint} />}
      <EntryPhraseFields
        ref={phrases}
        draft={draft}
        errors={errors}
        onChange={capture.change}
        sideBySide
        tagsWithExplanation
        tags={
          <TagPicker
            ref={tags}
            selectedIds={draft.tagIds}
            onChange={capture.changeTags}
            error={capture.tagsNotice ?? undefined}
          />
        }
        trailing={
          <Button type="submit" loading={capture.saving} className={styles.save}>
            {capture.saving ? 'Guardando…' : failed ? 'Reintentar' : 'Guardar'}
            {!capture.saving && (
              <kbd aria-hidden="true" className={styles.key}>
                Enter
              </kbd>
            )}
          </Button>
        }
      />
      {failed && <EntryNotice notice={notice} />}
    </form>
  )
}
