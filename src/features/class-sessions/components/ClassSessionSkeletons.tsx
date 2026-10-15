import { Skeleton } from '@/shared/ui'
import styles from './ClassSessionSkeletons.module.css'

export function ClassSessionSkeletons({ count }: { count: number }) {
  return (
    <div className={styles.cards} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={styles.card}>
          <Skeleton width="60%" height="20px" radius="6px" />
          <Skeleton width="45%" height="14px" radius="6px" />
          <Skeleton width="30%" height="24px" radius="6px" />
        </div>
      ))}
    </div>
  )
}
