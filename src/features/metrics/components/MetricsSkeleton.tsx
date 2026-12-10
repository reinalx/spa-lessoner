import styles from './MetricsSkeleton.module.css'

export function MetricsSkeleton() {
  return (
    <div role="status" aria-label="Cargando métricas" className={styles.skeleton}>
      <div className={styles.average}>
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className={styles.column}>
        <div className={styles.ratio}>
          <span />
          <span />
          <span />
        </div>
        <div className={styles.totals}>
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  )
}
