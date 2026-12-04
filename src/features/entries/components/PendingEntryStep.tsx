import { useEffect, useState, type ReactNode, type SubmitEvent } from 'react'
import { TagPicker } from '@/features/tags'
import { Alert, Button, useToast } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import { useEntryEditor } from '../hooks/useEntryEditor'
import { pendingGaps, type PendingGaps } from '../model/pendingGaps'
import { EntryPhrases } from './EntryPhrases'
import { ExplanationField } from './ExplanationField'
import styles from './PendingEntryStep.module.css'

const SAVE_FAILURES = {
  offline: 'Sin conexión. Lo que has escrito sigue aquí; vuelve a intentarlo.',
  unexpected: 'No se ha podido guardar la entrada. Inténtalo de nuevo.',
}

const GAP_MESSAGES = {
  explanation: 'Escribe la explicación para completar la entrada.',
  tags: 'Elige al menos una etiqueta para completar la entrada.',
}

interface PendingEntryStepProps {
  entry: Entry
  stamp?: ReactNode
  last: boolean
  onSaved: (entry: Entry) => void
  onSavingChange: (saving: boolean) => void
  onNext: () => void
}

export function PendingEntryStep({
  entry,
  stamp,
  last,
  onSaved,
  onSavingChange,
  onNext,
}: PendingEntryStepProps) {
  const toast = useToast()
  const [gaps, setGaps] = useState<PendingGaps | null>(null)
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
    const saved = await editor.submit()
    if (!saved) return
    if (saved.pending) setGaps(pendingGaps(saved))
    else onNext()
  }

  const explanationError =
    gaps?.explanation && editor.draft.explanation.trim() === ''
      ? GAP_MESSAGES.explanation
      : undefined
  const tagsError =
    editor.tagsNotice ??
    (gaps?.tags && editor.draft.tagIds.length === 0 ? GAP_MESSAGES.tags : undefined)

  return (
    <form className={styles.form} onSubmit={(event) => void save(event)} noValidate>
      <div className={styles.phrases}>
        <EntryPhrases entry={entry} stamp={stamp} />
      </div>
      <ExplanationField
        optional={false}
        value={editor.draft.explanation}
        error={editor.errors.explanation ?? explanationError}
        onChange={(value) => {
          editor.change('explanation', value)
        }}
      />
      <TagPicker
        entryTags={entry.tags}
        selectedIds={editor.draft.tagIds}
        onChange={editor.changeTags}
        error={tagsError}
      />
      {editor.notice && (
        <Alert icon={editor.notice === 'offline' ? 'offline' : 'alert'}>
          {SAVE_FAILURES[editor.notice === 'offline' ? 'offline' : 'unexpected']}
        </Alert>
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
