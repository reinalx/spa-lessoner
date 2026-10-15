import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { InlineEntryForm } from '@/features/entries'
import { Alert, Button, DESKTOP_QUERY, useMediaQuery } from '@/shared/ui'
import { ActiveClassHeader } from '../components/ActiveClassHeader'
import { ActiveClassSkeleton } from '../components/ActiveClassSkeleton'
import { BackButton } from '../components/BackButton'
import { ClassEntries } from '../components/ClassEntries'
import { EntryCounters } from '../components/EntryCounters'
import { FinishClassSessionButton } from '../components/FinishClassSessionButton'
import { useActiveClassSession } from '../hooks/useActiveClassSession'
import { useClassSessionEntries } from '../hooks/useClassSessionEntries'
import { useRecordSavedEntry } from '../hooks/useRecordSavedEntry'
import type { ClassSession } from '../model/classSession'
import { CLASSES_PATH } from '../paths'
import styles from './ActiveClassSessionPage.module.css'

interface ActiveClassSessionPageProps {
  accountMenu?: (close: () => void) => ReactNode
}

export function ActiveClassSessionPage({ accountMenu }: ActiveClassSessionPageProps) {
  const active = useActiveClassSession()

  if (active.data === null) return <Navigate to={CLASSES_PATH} replace />
  if (active.data) return <LoadedClass session={active.data} accountMenu={accountMenu} />
  if (active.isError) {
    return (
      <LoadFailure
        onRetry={() => {
          void active.refetch()
        }}
      />
    )
  }
  return (
    <Screen>
      <ActiveClassSkeleton />
    </Screen>
  )
}

function LoadedClass({
  session,
  accountMenu,
}: { session: ClassSession } & ActiveClassSessionPageProps) {
  const active = useActiveClassSession()
  const entries = useClassSessionEntries(session.id)
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const recordSavedEntry = useRecordSavedEntry()

  if (!entries.data) {
    if (entries.isError) {
      return (
        <LoadFailure
          onRetry={() => {
            void active.refetch()
            void entries.refetch()
          }}
        />
      )
    }
    return (
      <Screen>
        <ActiveClassSkeleton />
      </Screen>
    )
  }

  const { errorCount, improvementCount } = entries.data
  return (
    <Screen>
      <ActiveClassHeader
        session={session}
        accountMenu={accountMenu}
        actions={<FinishClassSessionButton session={session} />}
        counters={<EntryCounters errorCount={errorCount} improvementCount={improvementCount} />}
      />
      {desktop && <InlineEntryForm hint="Se guarda en esta clase" onSaved={recordSavedEntry} />}
      <ClassEntries entries={entries.data.entries} />
    </Screen>
  )
}

function LoadFailure({ onRetry }: { onRetry: () => void }) {
  return (
    <Screen>
      <div className={styles.failureHeader}>
        <BackButton />
        <h1 className={styles.failureTitle}>Clase en curso</h1>
      </div>
      <Alert icon="offline">
        No se ha podido cargar la clase. La clase sigue en curso y lo que apuntes se guardará en
        ella.
      </Alert>
      <Button className={styles.retry} onClick={onRetry}>
        Reintentar
      </Button>
    </Screen>
  )
}

function Screen({ children }: { children: ReactNode }) {
  return <div className={styles.page}>{children}</div>
}
