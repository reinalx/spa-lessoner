import { Skeleton } from '@/shared/ui'
import styles from './EntryLogSkeletons.module.css'

export function EntryLogCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={styles.header}>
        <Skeleton width="56px" height="22px" radius="6px" />
        <Skeleton width="80px" height="14px" radius="6px" />
      </div>
      <Skeleton width="90%" height="16px" radius="6px" />
      <Skeleton width="75%" height="16px" radius="6px" />
      <div className={styles.chips}>
        <Skeleton width="88px" height="22px" radius="999px" />
        <Skeleton width="64px" height="22px" radius="999px" />
      </div>
    </div>
  )
}

export function EntryLogCardSkeletons({ count }: { count: number }) {
  return (
    <div className={styles.cards}>
      {Array.from({ length: count }, (_, index) => (
        <EntryLogCardSkeleton key={index} />
      ))}
    </div>
  )
}

export function EntryLogRowSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <tr aria-hidden="true">
      <td>
        <Skeleton width="72px" height="14px" radius="6px" />
      </td>
      {!compact && (
        <td>
          <Skeleton width="52px" height="22px" radius="6px" />
        </td>
      )}
      <td>
        <Skeleton width="90%" height="16px" radius="6px" />
      </td>
      <td className={styles.stack}>
        <Skeleton width="85%" height="16px" radius="6px" />
        <Skeleton width="60%" height="12px" radius="6px" />
      </td>
      {!compact && (
        <>
          <td>
            <Skeleton width="88px" height="22px" radius="999px" />
          </td>
          <td />
        </>
      )}
    </tr>
  )
}
