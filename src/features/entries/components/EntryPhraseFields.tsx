import {
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { Button, cx, Icon, motion, TextArea } from '@/shared/ui'
import { singleLine, type EntryDraft, type EntryField, type FieldErrors } from '../model/entryDraft'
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
  afterPhrases?: ReactNode
  tags?: ReactNode
  tagsWithExplanation?: boolean
  trailing?: ReactNode
  beforeActions?: ReactNode
  correctedLabel?: string
  submitOnEnter?: boolean
  messages?: Partial<Record<EntryField, string>>
}

export function EntryPhraseFields({
  ref,
  draft,
  errors,
  onChange,
  explanationOpen = false,
  afterPhrases,
  tags,
  tagsWithExplanation = false,
  trailing,
  beforeActions,
  correctedLabel,
  submitOnEnter = true,
  messages,
}: EntryPhraseFieldsProps) {
  const originalRef = useRef<HTMLTextAreaElement>(null)
  const correctedRef = useRef<HTMLTextAreaElement>(null)
  const explanationRef = useRef<HTMLTextAreaElement>(null)
  const [explanationOpened, setExplanationOpened] = useState(explanationOpen)
  const [unfolding, setUnfolding] = useState(false)

  const focusField = (field: EntryField) => {
    const targets = {
      originalText: originalRef,
      correctedText: correctedRef,
      explanation: explanationRef,
    }
    const target = targets[field].current
    target?.focus()
    if (field === 'explanation' && target)
      target.setSelectionRange(target.value.length, target.value.length)
  }

  const errorOf = (field: EntryField) =>
    errors[field] ? (messages?.[field] ?? errors[field]) : undefined

  const saveFromCorrected = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
    event.preventDefault()
    if (submitOnEnter) event.currentTarget.form?.requestSubmit()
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

  const moveToCorrected = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
    event.preventDefault()
    focusField('correctedText')
  }

  const openExplanation = () => {
    setUnfolding(true)
    setExplanationOpened(true)
    queueMicrotask(() => {
      focusField('explanation')
    })
  }

  const explanation = (
    <ExplanationField
      ref={explanationRef}
      value={draft.explanation}
      error={errors.explanation}
      onChange={(value) => {
        onChange('explanation', value)
      }}
    />
  )

  const addExplanation = (
    <Button variant="ghost" className={styles.addExplanation} onClick={openExplanation}>
      <Icon name="add" size={18} />
      {foldsTags ? 'Añadir explicación y etiquetas' : 'Añadir explicación'}
    </Button>
  )

  return (
    <>
      <div className={styles.phrases}>
        <TextArea
          ref={originalRef}
          label="Lo que dije"
          name="originalText"
          phrase
          value={draft.originalText}
          error={errorOf('originalText')}
          enterKeyHint="next"
          onKeyDown={moveToCorrected}
          onChange={(event) => {
            onChange('originalText', singleLine(event.target.value))
          }}
          {...PHRASE_ATTRIBUTES}
        />
        <TextArea
          ref={correctedRef}
          label={
            correctedLabel ??
            (draft.type === 'IMPROVEMENT' ? 'Cómo sonaría más natural' : 'Cómo se dice')
          }
          name="correctedText"
          phrase
          value={draft.correctedText}
          error={errorOf('correctedText')}
          enterKeyHint={submitOnEnter ? 'send' : 'done'}
          onKeyDown={saveFromCorrected}
          onChange={(event) => {
            onChange('correctedText', singleLine(event.target.value))
          }}
          {...PHRASE_ATTRIBUTES}
        />
      </div>
      {afterPhrases}
      {showExplanation && unfolding ? (
        <div className={cx(motion.unfold, styles.unfolding, !trailing && styles.inPlaceOfButton)}>
          <div>
            {explanation}
            {foldsTags && tags}
          </div>
        </div>
      ) : (
        showExplanation && explanation
      )}
      {(!foldsTags || (showExplanation && !unfolding)) && tags}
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
