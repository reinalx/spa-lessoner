import { Skeleton } from '@/shared/ui'
import styles from './PendingEntryCard.module.css'

export function PendingCardSkeletons({ count }: { count: number }) {
  return Array.from({ length: count }, (_, index) => (
    <li key={index} className={styles.card} aria-hidden="true">
      <div className={styles.header}>
        <Skeleton width="56px" height="22px" radius="6px" />
        <Skeleton width="110px" height="14px" radius="6px" />
      </div>
      <Skeleton width="90%" height="16px" radius="6px" />
      <Skeleton width="75%" height="16px" radius="6px" />
      <div className={styles.footer}>
        <Skeleton width="120px" height="22px" radius="999px" />
        <Skeleton width="104px" height="44px" radius="12px" />
      </div>
    </li>
  ))
}
