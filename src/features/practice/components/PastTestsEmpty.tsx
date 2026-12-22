import { Icon } from '@/shared/ui'
import styles from './PastTestsEmpty.module.css'

export function PastTestsEmpty() {
  return (
    <section aria-labelledby="practice-past" className={styles.section}>
      <h2 id="practice-past" className={styles.title}>
        Repasos anteriores
      </h2>
      <div className={styles.card}>
        <span aria-hidden="true" className={styles.icon}>
          <Icon name="history" />
        </span>
        <span className={styles.text}>
          <span className={styles.heading}>Aún no has terminado ningún repaso</span>
          <span className={styles.note}>
            Aquí verás cada uno con lo que acertaste y lo que fallaste.
          </span>
        </span>
      </div>
    </section>
  )
}
