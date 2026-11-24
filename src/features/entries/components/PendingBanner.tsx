import { Link } from 'react-router'
import { DESKTOP_QUERY, Icon, useMediaQuery } from '@/shared/ui'
import { usePendingCount } from '../hooks/usePendingCount'
import { pendingBanner } from '../model/pendingTexts'
import { PENDING_ENTRIES_PATH } from '../paths'
import styles from './PendingBanner.module.css'

export function PendingBanner() {
  const { data: count } = usePendingCount()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  if (!count || desktop) return null

  const { title, text } = pendingBanner(count)
  return (
    <Link to={PENDING_ENTRIES_PATH} className={styles.banner}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name="edit" size={16} />
      </span>
      <span className={styles.copy}>
        <span className={styles.title}>{title}</span>
        <span className={styles.text}>{text}</span>
      </span>
      <span className={styles.action}>Completar</span>
    </Link>
  )
}
