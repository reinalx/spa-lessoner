import { Alert, Button, DESKTOP_QUERY, useMediaQuery, useOnVisible } from '@/shared/ui'
import { monthHeading, type MonthGroup } from '../model/classSessionList'
import { ClassSessionCard } from './ClassSessionCard'
import { ClassSessionSkeletons } from './ClassSessionSkeletons'
import { ClassSessionsTable } from './ClassSessionsTable'
import styles from './ClassSessionList.module.css'

interface ClassSessionListProps {
  groups: readonly MonthGroup[]
  hasMore: boolean
  loadingMore: boolean
  loadMoreFailed: boolean
  onLoadMore: () => void
}

export function ClassSessionList({
  groups,
  hasMore,
  loadingMore,
  loadMoreFailed,
  onLoadMore,
}: ClassSessionListProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const loaded = groups.reduce((total, { items }) => total + items.length, 0)

  return (
    <div className={styles.list}>
      {desktop ? (
        <ClassSessionsTable groups={groups} />
      ) : (
        groups.map((group) => (
          <section
            key={group.month}
            aria-labelledby={`month-${group.month}`}
            className={styles.group}
          >
            <h2 id={`month-${group.month}`} className={styles.month}>
              {monthHeading(group)}
            </h2>
            <div className={styles.cards}>
              {group.items.map((overview) => (
                <ClassSessionCard key={overview.session.id} overview={overview} />
              ))}
            </div>
          </section>
        ))
      )}
      {loadingMore && <LoadingMore />}
      {loadMoreFailed && <LoadMoreFailure onRetry={onLoadMore} />}
      {hasMore && !loadingMore && !loadMoreFailed && (
        <SentinelAtTheEnd key={loaded} onVisible={onLoadMore} />
      )}
    </div>
  )
}

function SentinelAtTheEnd({ onVisible }: { onVisible: () => void }) {
  const ref = useOnVisible(onVisible, { rootMargin: '200px' })
  return <div ref={ref} aria-hidden="true" />
}

function LoadingMore() {
  return (
    <div aria-busy="true">
      <span className="visually-hidden" role="status">
        Cargando más clases…
      </span>
      <ClassSessionSkeletons count={2} />
    </div>
  )
}

function LoadMoreFailure({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={styles.failure}>
      <Alert icon="offline">No se han podido cargar más clases.</Alert>
      <Button variant="secondary" onClick={onRetry}>
        Reintentar
      </Button>
    </div>
  )
}
