import styles from './PendingDot.module.css'

export function PendingDot({ decorative = false }: { decorative?: boolean }) {
  if (decorative) return <span className={styles.dot} aria-hidden="true" />

  return <span className={styles.dot} role="img" aria-label="Pendiente" title="Pendiente" />
}
