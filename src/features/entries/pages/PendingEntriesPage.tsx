import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import {
  DESKTOP_QUERY,
  EXIT_MS,
  Icon,
  LoadFailure,
  PullToRefresh,
  RefreshButton,
  useMediaQuery,
  usePresence,
  useRefresh,
} from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import { AllCaughtUp } from '../components/AllCaughtUp'
import { CompletePendingSheet } from '../components/CompletePendingSheet'
import { PendingCardSkeletons } from '../components/PendingCardSkeletons'
import { PendingEntryCard } from '../components/PendingEntryCard'
import { PendingEntryTable } from '../components/PendingEntryTable'
import { useLastDefined } from '../hooks/useLastDefined'
import { usePendingEntries } from '../hooks/usePendingEntries'
import { useRecordCompletedEntry } from '../hooks/useRecordCompletedEntry'
import { pendingSubtitle } from '../model/pendingTexts'
import styles from './PendingEntriesPage.module.css'

interface PendingEntriesPageProps {
  renderStamp?: (entry: Entry) => ReactNode
}

export function PendingEntriesPage({ renderStamp }: PendingEntriesPageProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const pending = usePendingEntries()
  const recordCompleted = useRecordCompletedEntry()
  const [completing, setCompleting] = useState<readonly Entry[] | null>(null)
  const shownCompleting = useLastDefined(completing ?? undefined)
  const sheetShown = usePresence(completing !== null, EXIT_MS.sheet)
  const { status, entries } = pending
  const { refresh, refreshing } = useRefresh(pending.refresh)
  const ready = status === 'ready' && entries.length > 0
  const subtitle = ready ? pendingSubtitle(entries.length) : null
  const completeAll = ready ? (
    <button
      type="button"
      className={styles.completeAll}
      onClick={() => {
        setCompleting(entries)
      }}
    >
      Completarlas todas
    </button>
  ) : null

  const body = (
    <div className={styles.body}>
      {!desktop && completeAll}
      {status === 'error' && (
        <LoadFailure
          variant="block"
          message="No se han podido cargar tus pendientes."
          onRetry={pending.retry}
        />
      )}
      {status === 'loading' && <Loading desktop={desktop} />}
      {status === 'ready' && entries.length === 0 && (
        <AllCaughtUp
          action={
            desktop ? undefined : (
              <Link to="/" className={styles.backToList}>
                Volver a Registros
              </Link>
            )
          }
        />
      )}
      {ready &&
        (desktop ? (
          <PendingEntryTable
            entries={entries}
            onComplete={(entry) => {
              setCompleting([entry])
            }}
          />
        ) : (
          <ul className={styles.cards}>
            {entries.map((entry) => (
              <PendingEntryCard
                key={entry.id}
                entry={entry}
                onComplete={() => {
                  setCompleting([entry])
                }}
              />
            ))}
          </ul>
        ))}
    </div>
  )

  return (
    <div className={styles.page}>
      {desktop ? (
        <header className={styles.desktopHeader}>
          <Link to="/" className={styles.backLink}>
            <Icon name="back" size={18} />
            Registros
          </Link>
          <div className={styles.titleRow}>
            <div>
              <h1 className={styles.title}>Pendientes</h1>
              <p className={styles.subtitle} aria-live="polite">
                {subtitle}
              </p>
            </div>
            <div className={styles.titleActions}>
              {completeAll}
              <RefreshButton refreshing={refreshing} onRefresh={refresh} />
            </div>
          </div>
        </header>
      ) : (
        <header className={styles.mobileHeader}>
          <div className={styles.titleRow}>
            <Link to="/" className={styles.back} aria-label="Volver">
              <Icon name="back" size={22} />
            </Link>
            <h1 className={styles.title}>Pendientes</h1>
          </div>
          <p className={styles.subtitle} aria-live="polite">
            {subtitle}
          </p>
        </header>
      )}
      {desktop ? body : <PullToRefresh onRefresh={refresh}>{body}</PullToRefresh>}
      {sheetShown && shownCompleting && (
        <CompletePendingSheet
          open={completing !== null}
          entries={shownCompleting}
          onSaved={recordCompleted}
          onClose={() => {
            setCompleting(null)
          }}
          closeLabel="Cerrar"
          stamp={renderStamp}
          variant="pending"
        />
      )}
    </div>
  )
}

function Loading({ desktop }: { desktop: boolean }) {
  return (
    <div aria-busy="true">
      <span className="visually-hidden" role="status">
        Cargando tus pendientes…
      </span>
      {desktop ? (
        <PendingEntryTable entries={[]} skeletonRows={3} />
      ) : (
        <ul className={styles.cards}>
          <PendingCardSkeletons count={3} />
        </ul>
      )}
    </div>
  )
}
