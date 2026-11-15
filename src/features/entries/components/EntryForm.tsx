import {
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
  type SubmitEvent,
} from 'react'
import type { Entry } from '../api/entriesApi'
import { Button, TextArea, TextField } from '@/shared/ui'
import { useEntryCapture } from '../hooks/useEntryCapture'
import type { EntryField } from '../model/entryDraft'
import { EntryNotice } from './EntryNotice'
import styles from './EntryForm.module.css'

export interface EntryFormHandle {
  focusFirstField: () => void
}

interface EntryFormProps {
  ref?: Ref<EntryFormHandle>
  onSaved?: (entry: Entry) => void
}

const PHRASE_ATTRIBUTES = {
  lang: 'en',
  autoComplete: 'off',
  autoCapitalize: 'sentences',
  autoCorrect: 'off',
  spellCheck: false,
  maxLength: 500,
} as const

export function EntryForm({ ref, onSaved }: EntryFormProps) {
  const originalRef = useRef<HTMLInputElement>(null)
  const correctedRef = useRef<HTMLInputElement>(null)
  const explanationRef = useRef<HTMLTextAreaElement>(null)
  const [explanationOpened, setExplanationOpened] = useState(false)

  const fields = {
    originalText: originalRef,
    correctedText: correctedRef,
    explanation: explanationRef,
  }
  const focusField = (field: EntryField) => fields[field].current?.focus()

  const capture = useEntryCapture({
    onInvalid: (field) => {
      if (field === 'explanation') setExplanationOpened(true)
      queueMicrotask(() => focusField(field))
    },
    onSaved: (entry) => {
      setExplanationOpened(false)
      focusField('originalText')
      onSaved?.(entry)
    },
  })

  useImperativeHandle(ref, () => ({ focusFirstField: () => focusField('originalText') }))

  const { draft, errors, notice } = capture
  const showExplanation = explanationOpened || draft.explanation !== '' || !!errors.explanation
  const failed = notice === 'offline' || notice === 'unexpected'

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    capture.save()
  }

  const moveToCorrected = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
    event.preventDefault()
    focusField('correctedText')
  }

  const openExplanation = () => {
    setExplanationOpened(true)
    queueMicrotask(() => focusField('explanation'))
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <TextField
        ref={originalRef}
        label="Lo que dije"
        name="originalText"
        phrase
        value={draft.originalText}
        error={errors.originalText}
        enterKeyHint="next"
        onKeyDown={moveToCorrected}
        onChange={(event) => {
          capture.change('originalText', event.target.value)
        }}
        {...PHRASE_ATTRIBUTES}
      />
      <TextField
        ref={correctedRef}
        label="Cómo se dice"
        name="correctedText"
        phrase
        value={draft.correctedText}
        error={errors.correctedText}
        enterKeyHint="send"
        onChange={(event) => {
          capture.change('correctedText', event.target.value)
        }}
        {...PHRASE_ATTRIBUTES}
      />
      {showExplanation ? (
        <TextArea
          ref={explanationRef}
          label="Explicación"
          name="explanation"
          optional
          value={draft.explanation}
          error={errors.explanation}
          maxLength={2000}
          onChange={(event) => {
            capture.change('explanation', event.target.value)
          }}
        />
      ) : (
        <Button variant="ghost" className={styles.addExplanation} onClick={openExplanation}>
          Añadir explicación
        </Button>
      )}
      {notice && <EntryNotice notice={notice} />}
      <Button type="submit" size="large" fullWidth loading={capture.saving}>
        {capture.saving ? 'Guardando…' : failed ? 'Reintentar' : 'Guardar'}
      </Button>
    </form>
  )
}
