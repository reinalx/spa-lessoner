import { Link } from 'react-router'
import { DESKTOP_QUERY, Icon, useMediaQuery } from '@/shared/ui'
import { usePendingCount } from '../hooks/usePendingCount'
import { pendingBanner } from '../model/pendingTexts'
import { PendingDot } from './PendingDot'
import { PENDING_ENTRIES_PATH } from '../paths'
import styles from './PendingBanner.module.css'

export function PendingBanner() {
  const { data: count } = usePendingCount()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  if (!count || desktop) return null

  return (
    <Link to={PENDING_ENTRIES_PATH} className={styles.banner}>
      <span className={styles.dotSlot}>
        <PendingDot decorative />
      </span>
      <span className={styles.title}>{pendingBanner(count)}</span>
      <span className={styles.action}>Completar</span>
      <Icon name="chevron" size={16} />
    </Link>
  )
}
