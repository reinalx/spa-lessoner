import { cx } from '@/shared/ui'
import styles from './ErrorsByTagSkeleton.module.css'

const TOP_ROWS = ['full', 'wide', 'narrow'] as const
const LIGHT_ROWS = ['first', 'second', 'third'] as const

export function ErrorsByTagSkeleton() {
  return (
    <div role="status" aria-label="Cargando los errores por tipo" className={styles.skeleton}>
      <div className={cx(styles.card, styles.dark)}>
        <div className={styles.heading} />
        {TOP_ROWS.map((width) => (
          <div key={width} className={styles.top}>
            <div className={styles.circle} />
            <div className={cx(styles.line, styles[width])} />
            {width === 'full' && <div className={styles.number} />}
          </div>
        ))}
      </div>
      <div className={cx(styles.card, styles.light)}>
        <div className={styles.heading} />
        {LIGHT_ROWS.map((row) => (
          <div key={row} className={cx(styles.bars, styles[row])}>
            <div className={styles.label} />
            <div className={styles.bar} />
          </div>
        ))}
      </div>
    </div>
  )
}
