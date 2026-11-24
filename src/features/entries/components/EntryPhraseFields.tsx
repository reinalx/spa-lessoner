import {
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { Button, cx, TextField } from '@/shared/ui'
import type { EntryDraft, EntryField, FieldErrors } from '../model/entryDraft'
import { ExplanationField } from './ExplanationField'
import styles from './EntryPhraseFields.module.css'

const PHRASE_ATTRIBUTES = {
  lang: 'en',
  autoComplete: 'off',
  autoCapitalize: 'sentences',
  autoCorrect: 'off',
  spellCheck: false,
  maxLength: 500,
} as const

export interface EntryPhraseFieldsHandle {
  focusField: (field: EntryField) => void
  focusInvalid: (field: EntryField) => void
  closeExplanation: () => void
}

interface EntryPhraseFieldsProps {
  ref?: Ref<EntryPhraseFieldsHandle>
  draft: EntryDraft
  errors: FieldErrors
  onChange: (field: EntryField, value: string) => void
  explanationOpen?: boolean
  sideBySide?: boolean
  tags?: ReactNode
  tagsWithExplanation?: boolean
  trailing?: ReactNode
  beforeActions?: ReactNode
}

export function EntryPhraseFields({
  ref,
  draft,
  errors,
  onChange,
  explanationOpen = false,
  sideBySide = false,
  tags,
  tagsWithExplanation = false,
  trailing,
  beforeActions,
}: EntryPhraseFieldsProps) {
  const originalRef = useRef<HTMLInputElement>(null)
  const correctedRef = useRef<HTMLInputElement>(null)
  const explanationRef = useRef<HTMLTextAreaElement>(null)
  const [explanationOpened, setExplanationOpened] = useState(explanationOpen)

  const focusField = (field: EntryField) => {
    const targets = {
      originalText: originalRef,
      correctedText: correctedRef,
      explanation: explanationRef,
    }
    targets[field].current?.focus()
  }

  useImperativeHandle(ref, () => ({
    focusField,
    focusInvalid: (field) => {
      if (field === 'explanation') setExplanationOpened(true)
      queueMicrotask(() => {
        focusField(field)
      })
    },
    closeExplanation: () => {
      setExplanationOpened(false)
    },
  }))

  const foldsTags = tags !== undefined && tagsWithExplanation
  const showExplanation =
    explanationOpened ||
    draft.explanation !== '' ||
    !!errors.explanation ||
    (foldsTags && draft.tagIds.length > 0)

  const moveToCorrected = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
    event.preventDefault()
    focusField('correctedText')
  }

  const openExplanation = () => {
    setExplanationOpened(true)
    queueMicrotask(() => {
      focusField('explanation')
    })
  }

  const addExplanation = (
    <Button variant="ghost" className={styles.addExplanation} onClick={openExplanation}>
      {foldsTags ? 'Añadir explicación y etiquetas' : 'Añadir explicación'}
    </Button>
  )

  return (
    <>
      <div className={cx(styles.phrases, sideBySide && styles.sideBySide)}>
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
            onChange('originalText', event.target.value)
          }}
          {...PHRASE_ATTRIBUTES}
        />
        <TextField
          ref={correctedRef}
          label={draft.type === 'IMPROVEMENT' ? 'Cómo sonaría más natural' : 'Cómo se dice'}
          name="correctedText"
          phrase
          value={draft.correctedText}
          error={errors.correctedText}
          enterKeyHint="send"
          onChange={(event) => {
            onChange('correctedText', event.target.value)
          }}
          {...PHRASE_ATTRIBUTES}
        />
      </div>
      {showExplanation && (
        <ExplanationField
          ref={explanationRef}
          value={draft.explanation}
          error={errors.explanation}
          onChange={(value) => {
            onChange('explanation', value)
          }}
        />
      )}
      {(!foldsTags || showExplanation) && tags}
      {beforeActions}
      {trailing ? (
        <div className={styles.actions}>
          {!showExplanation && addExplanation}
          {trailing}
        </div>
      ) : (
        !showExplanation && addExplanation
      )}
    </>
  )
}
