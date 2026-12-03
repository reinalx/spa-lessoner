import { cx, LoadFailure, DESKTOP_QUERY, useMediaQuery, useOnVisible } from '@/shared/ui'
import type { Entry, EntryHighlight } from '../api/entriesApi'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { groupByDay } from '../model/entryDates'
import { EntryLogCard } from './EntryLogCard'
import { EntryLogCardSkeletons } from './EntryLogSkeletons'
import { EntryLogTable } from './EntryLogTable'
import styles from './EntryList.module.css'

interface EntryListProps {
  entries: readonly Entry[]
  hasMore: boolean
  loadingMore: boolean
  loadMoreFailed: boolean
  onLoadMore: () => void
  stale?: boolean
  selectedId?: string
  compact?: boolean
  renderClassField?: ClassFieldSlot
  highlights?: ReadonlyMap<string, EntryHighlight>
}

export function EntryList({
  entries,
  hasMore,
  loadingMore,
  loadMoreFailed,
  onLoadMore,
  stale = false,
  selectedId,
  compact = false,
  renderClassField,
  highlights,
}: EntryListProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const now = new Date()

  return (
    <div className={cx(styles.list, stale && styles.stale)} aria-busy={stale || undefined}>
      {stale && (
        <div className={styles.progress} role="progressbar" aria-label="Filtrando entradas" />
      )}
      {desktop ? (
        <EntryLogTable
          entries={entries}
          now={now}
          skeletonRows={loadingMore ? 1 : 0}
          selectedId={selectedId}
          compact={compact}
          renderClassField={renderClassField}
          highlights={highlights}
        />
      ) : (
        groupByDay(entries, now).map((group) => (
          <section key={group.key} aria-label={group.label} className={styles.group}>
            <h2 className={styles.day}>{group.label}</h2>
            <div className={styles.cards}>
              {group.items.map((entry) => (
                <EntryLogCard
                  key={entry.id}
                  entry={entry}
                  renderClassField={renderClassField}
                  highlight={highlights?.get(entry.id)}
                />
              ))}
            </div>
          </section>
        ))
      )}
      {loadingMore && (
        <div aria-busy="true">
          <span className={styles.loadingMore} role="status">
            Cargando más entradas…
          </span>
          {!desktop && <EntryLogCardSkeletons count={1} />}
        </div>
      )}
      {loadMoreFailed && (
        <LoadFailure
          variant="inline"
          message="No se han podido cargar más entradas."
          onRetry={onLoadMore}
        />
      )}
      {hasMore && !loadingMore && !loadMoreFailed && (
        <SentinelAtTheEnd key={entries.length} onVisible={onLoadMore} />
      )}
    </div>
  )
}

function SentinelAtTheEnd({ onVisible }: { onVisible: () => void }) {
  const ref = useOnVisible(onVisible, { rootMargin: '200px' })
  return <div ref={ref} aria-hidden="true" />
}
