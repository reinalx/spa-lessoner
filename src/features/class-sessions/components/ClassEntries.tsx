import { useMemo } from 'react'
import { EmptyState, DESKTOP_QUERY, useMediaQuery } from '@/shared/ui'
import { EntryCard, EntryTable, type Entry } from '@/features/entries'
import { useNewlyAdded } from '../hooks/useNewlyAdded'
import styles from './ClassEntries.module.css'

const EMPTY_TITLE = 'Aún no has apuntado nada'
const EMPTY_TEXT = {
  mobile:
    'Cuando te corrijan algo, pulsa «Añadir». Lo que guardes aparecerá aquí, lo más reciente arriba.',
  desktop:
    'Cuando te corrijan algo, escríbelo arriba y pulsa Enter. Lo que guardes aparecerá aquí, lo más reciente arriba.',
}

export function ClassEntries({ entries }: { entries: readonly Entry[] }) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const ids = useMemo(() => entries.map(({ id }) => id), [entries])
  const highlighted = useNewlyAdded(ids)

  if (entries.length === 0) {
    return (
      <div className={styles.empty}>
        <EmptyState
          icon="edit"
          title={EMPTY_TITLE}
          description={desktop ? EMPTY_TEXT.desktop : EMPTY_TEXT.mobile}
        />
        {!desktop && <PointerToAdd />}
      </div>
    )
  }
  if (desktop) return <EntryTable entries={entries} highlightedIds={highlighted} />
  return (
    <div className={styles.cards}>
      {entries.map((entry) => (
        <EntryCard key={entry.id} entry={entry} highlighted={highlighted.has(entry.id)} />
      ))}
    </div>
  )
}

function PointerToAdd() {
  return (
    <svg
      className={styles.arrow}
      aria-hidden="true"
      width="80"
      height="90"
      viewBox="0 0 80 90"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M8 4c4 40 30 66 62 76" strokeDasharray="4 6" />
      <path d="M60 72l10 8-12 3" />
    </svg>
  )
}
