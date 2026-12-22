import styles from './PracticeSkeleton.module.css'

export function PracticeSkeleton() {
  return (
    <section aria-busy="true" aria-label="Cargando tus repasos" className={styles.card}>
      <span aria-hidden="true" className={styles.chip} />
      <span aria-hidden="true" className={styles.figure} />
      <span aria-hidden="true" className={styles.bar} />
      <span aria-hidden="true" className={styles.button} />
    </section>
  )
}
