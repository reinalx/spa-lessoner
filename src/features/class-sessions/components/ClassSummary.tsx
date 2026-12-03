import { useState } from 'react'
import { CompletePendingSheet, type Entry } from '@/features/entries'
import { EXIT_MS, Icon, usePresence } from '@/shared/ui'
import type { ClassSessionSummary } from '../api/classSessionsApi'
import { useRecordEditedEntry } from '../hooks/useRecordEditedEntry'
import { EntryCounters } from './EntryCounters'
import { PendingEntriesCard } from './PendingEntriesCard'
import { TopTags } from './TopTags'
import styles from './ClassSummary.module.css'

interface ClassSummaryProps {
  summary: ClassSessionSummary
  entries: readonly Entry[]
}

export function ClassSummary({ summary, entries }: ClassSummaryProps) {
  const empty = summary.entryCount === 0

  return (
    <div className={styles.stats}>
      <EntryCounters
        stacked
        errorCount={summary.errorCount}
        improvementCount={summary.improvementCount}
      />
      {empty ? (
        <NoMistakes />
      ) : (
        <>
          <Pending
            classSessionId={summary.session.id}
            pendingCount={summary.pendingCount}
            entries={entries}
          />
          <TopTags topTags={summary.topTags} />
        </>
      )}
    </div>
  )
}

interface PendingProps {
  classSessionId: string
  pendingCount: number
  entries: readonly Entry[]
}

function Pending({ classSessionId, pendingCount, entries }: PendingProps) {
  const [completing, setCompleting] = useState(false)
  const sheetShown = usePresence(completing, EXIT_MS.sheet)
  const recordEdited = useRecordEditedEntry(classSessionId)
  const [hadPending, setHadPending] = useState(pendingCount > 0)
  if (pendingCount > 0 && !hadPending) setHadPending(true)

  return (
    <>
      {pendingCount > 0 && (
        <PendingEntriesCard
          pendingCount={pendingCount}
          onComplete={() => {
            setCompleting(true)
          }}
        />
      )}
      {pendingCount === 0 && hadPending && (
        <p role="status" className={styles.done}>
          <Icon name="check" size={20} strokeWidth={2.4} />
          Todo completado: no queda ninguna pendiente.
        </p>
      )}
      {sheetShown && (
        <CompletePendingSheet
          open={completing}
          entries={entries}
          onSaved={recordEdited}
          closeLabel="Cerrar y volver al resumen"
          onClose={() => {
            setCompleting(false)
          }}
        />
      )}
    </>
  )
}

function NoMistakes() {
  return (
    <section className={styles.none} aria-labelledby="no-mistakes">
      <h2 id="no-mistakes" className={styles.noneTitle}>
        Clase <mark className={styles.mark}>sin errores</mark>
      </h2>
      <p className={styles.noneText}>
        No apuntaste nada en esta clase. Cuenta como una clase sin errores en tus métricas.
      </p>
    </section>
  )
}
