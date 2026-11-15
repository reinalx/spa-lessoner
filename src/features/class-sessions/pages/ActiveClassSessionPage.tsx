import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { InlineEntryForm } from '@/features/entries'
import { DESKTOP_QUERY, useMediaQuery } from '@/shared/ui'
import { ActiveClassHeader } from '../components/ActiveClassHeader'
import { ActiveClassSkeleton } from '../components/ActiveClassSkeleton'
import { ClassEntries } from '../components/ClassEntries'
import { ClassLoadFailure, ClassScreen } from '../components/ClassScreen'
import { EntryCounters } from '../components/EntryCounters'
import { FinishClassSessionButton } from '../components/FinishClassSessionButton'
import { useActiveClassSession } from '../hooks/useActiveClassSession'
import { useClassSessionEntries } from '../hooks/useClassSessionEntries'
import { useRecordSavedEntry } from '../hooks/useRecordSavedEntry'
import type { ClassSession } from '../model/classSession'
import { CLASSES_PATH } from '../paths'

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
    <ClassScreen>
      <ActiveClassSkeleton />
    </ClassScreen>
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
      <ClassScreen>
        <ActiveClassSkeleton />
      </ClassScreen>
    )
  }

  const { errorCount, improvementCount } = entries.data
  return (
    <ClassScreen>
      <ActiveClassHeader
        session={session}
        accountMenu={accountMenu}
        actions={<FinishClassSessionButton session={session} />}
        counters={<EntryCounters errorCount={errorCount} improvementCount={improvementCount} />}
      />
      {desktop && <InlineEntryForm hint="Se guarda en esta clase" onSaved={recordSavedEntry} />}
      <ClassEntries entries={entries.data.entries} session={session} />
    </ClassScreen>
  )
}

function LoadFailure({ onRetry }: { onRetry: () => void }) {
  return (
    <ClassLoadFailure
      title="Clase en curso"
      message="No se ha podido cargar la clase. La clase sigue en curso y lo que apuntes se guardará en ella."
      onRetry={onRetry}
    />
  )
}
