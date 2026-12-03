import { Link } from 'react-router'
import { usePendingCount } from '../hooks/usePendingCount'
import { pendingCount, pendingTabLabel } from '../model/pendingTexts'
import { PENDING_ENTRIES_PATH } from '../paths'
import styles from './PendingNavIndicators.module.css'

export function PendingTabBadge() {
  const { data: count } = usePendingCount()
  if (!count) return null

  return (
    <span className={styles.badge} aria-hidden="true">
      {count}
    </span>
  )
}

export function PendingTabLabel() {
  const { data: count } = usePendingCount()
  if (!count) return null

  return <span className="visually-hidden">{pendingTabLabel(count)}</span>
}

export function PendingNavChip() {
  const { data: count } = usePendingCount()
  if (!count) return null

  const label = pendingCount(count)
  return (
    <Link to={PENDING_ENTRIES_PATH} className={styles.count} aria-label={label} title={label}>
      {count}
    </Link>
  )
}
