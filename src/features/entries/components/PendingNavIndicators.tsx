import { Link } from 'react-router'
import { cx } from '@/shared/ui'
import { usePendingCount } from '../hooks/usePendingCount'
import { pendingChip, pendingTabLabel } from '../model/pendingTexts'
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
  if (count === undefined) return null

  return (
    <Link to={PENDING_ENTRIES_PATH} className={cx(styles.chip, count === 0 && styles.clear)}>
      {pendingChip(count)}
    </Link>
  )
}
