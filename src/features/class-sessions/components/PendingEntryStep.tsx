import { useEffect, type SubmitEvent } from 'react'
import { EntryPhrases, ExplanationField, useEntryEditor, type Entry } from '@/features/entries'
import { TagPicker } from '@/features/tags'
import { Button, useToast } from '@/shared/ui'
import { FailureNotice } from './FailureNotice'
import styles from './PendingEntryStep.module.css'

const SAVE_FAILURES = {
  offline: 'Sin conexión. Lo que has escrito sigue aquí; vuelve a intentarlo.',
  unexpected: 'No se ha podido guardar la entrada. Inténtalo de nuevo.',
}

interface PendingEntryStepProps {
  entry: Entry
  last: boolean
  onSaved: (entry: Entry) => void
  onSavingChange: (saving: boolean) => void
  onNext: () => void
}

export function PendingEntryStep({
  entry,
  last,
  onSaved,
  onSavingChange,
  onNext,
}: PendingEntryStepProps) {
  const toast = useToast()
  const editor = useEntryEditor(entry, {
    onSaved,
    onGone: () => {
      toast.show({ message: 'Esta entrada ya no existe.' })
      onNext()
    },
  })

  useEffect(() => {
    onSavingChange(editor.saving)
  }, [editor.saving, onSavingChange])

  const save = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (await editor.submit()) onNext()
  }

  return (
    <form className={styles.form} onSubmit={(event) => void save(event)} noValidate>
      <div className={styles.phrases}>
        <EntryPhrases entry={entry} />
      </div>
      <ExplanationField
        value={editor.draft.explanation}
        error={editor.errors.explanation}
        onChange={(value) => {
          editor.change('explanation', value)
        }}
      />
      <TagPicker
        selectedIds={editor.draft.tagIds}
        onChange={editor.changeTags}
        error={editor.tagsNotice ?? undefined}
      />
      {editor.notice && (
        <FailureNotice
          failure={editor.notice === 'offline' ? 'offline' : 'unexpected'}
          messages={SAVE_FAILURES}
        />
      )}
      <div className={styles.actions}>
        <Button variant="secondary" size="large" disabled={editor.saving} onClick={onNext}>
          Saltar
        </Button>
        <Button type="submit" size="large" loading={editor.saving}>
          {editor.saving
            ? 'Guardando…'
            : editor.notice
              ? 'Reintentar'
              : last
                ? 'Guardar y terminar'
                : 'Guardar y siguiente'}
        </Button>
      </div>
    </form>
  )
}
