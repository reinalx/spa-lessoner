import { Skeleton } from '@/shared/ui'
import styles from './ActiveClassSkeleton.module.css'

export function ActiveClassSkeleton() {
  return (
    <div className={styles.skeleton} aria-busy="true">
      <span className="visually-hidden" role="status">
        Cargando la clase…
      </span>
      <Skeleton width="180px" height="26px" radius="8px" />
      <div className={styles.counters}>
        <Skeleton width="100%" height="58px" radius="14px" />
        <Skeleton width="100%" height="58px" radius="14px" />
      </div>
      {[0, 1].map((card) => (
        <div key={card} className={styles.card}>
          <Skeleton width="56px" height="20px" radius="6px" />
          <Skeleton width="85%" height="16px" radius="6px" />
          <Skeleton width="70%" height="16px" radius="6px" />
        </div>
      ))}
    </div>
  )
}
