import type { ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { ApiError } from '@/shared/api/ApiError'
import { EmptyState } from '@/shared/ui'
import { ActiveClassSkeleton } from '../components/ActiveClassSkeleton'
import { ClassEntries } from '../components/ClassEntries'
import { ClassHeader } from '../components/ClassHeader'
import { ClassLoadFailure, ClassScreen } from '../components/ClassScreen'
import { ClassSummary } from '../components/ClassSummary'
import { EntryCounters } from '../components/EntryCounters'
import { useClassSessionEntries } from '../hooks/useClassSessionEntries'
import { useClassSessionSummary } from '../hooks/useClassSessionSummary'
import { formatTimeRange } from '../model/time'
import { ACTIVE_CLASS_SESSION_PATH, CLASSES_PATH } from '../paths'
import styles from './ClassSessionPage.module.css'

interface ClassSessionPageProps {
  accountMenu?: (close: () => void) => ReactNode
}

function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404
}

export function ClassSessionPage({ accountMenu }: ClassSessionPageProps) {
  const { id = '' } = useParams()
  const summary = useClassSessionSummary(id)
  const entries = useClassSessionEntries(id)

  if (isNotFound(summary.error) || isNotFound(entries.error)) return <NotFound />
  if (summary.data && !summary.data.session.endedAt) {
    return <Navigate to={ACTIVE_CLASS_SESSION_PATH} replace />
  }
  if (summary.data && entries.data) {
    return (
      <ClassScreen>
        <ClassHeader
          session={summary.data.session}
          accountMenu={accountMenu}
          details={
            <span>{formatTimeRange(summary.data.session, summary.data.durationMinutes)}</span>
          }
          counters={
            <EntryCounters
              errorCount={summary.data.errorCount}
              improvementCount={summary.data.improvementCount}
            />
          }
        />
        <ClassSummary summary={summary.data} entries={entries.data.entries} />
        {summary.data.entryCount > 0 && (
          <section className={styles.entries} aria-labelledby="class-entries">
            <h2 id="class-entries" className={styles.entriesTitle}>
              {`Entradas · ${entries.data.entries.length.toString()}`}
            </h2>
            <ClassEntries entries={entries.data.entries} session={summary.data.session} />
          </section>
        )}
      </ClassScreen>
    )
  }
  if (summary.isError || entries.isError) {
    return (
      <ClassLoadFailure
        title="Clase"
        message="No se ha podido cargar la clase."
        onRetry={() => {
          void summary.refetch()
          void entries.refetch()
        }}
      />
    )
  }
  return (
    <ClassScreen>
      <ActiveClassSkeleton />
    </ClassScreen>
  )
}

function NotFound() {
  return (
    <ClassScreen>
      <EmptyState
        icon="classes"
        title="Esta clase no existe."
        description="Puede que se haya borrado o que el enlace no sea correcto."
        action={
          <Link to={CLASSES_PATH} className={styles.link}>
            Ir a Clases
          </Link>
        }
      />
    </ClassScreen>
  )
}
