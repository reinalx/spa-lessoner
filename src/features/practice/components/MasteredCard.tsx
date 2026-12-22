import { Icon } from '@/shared/ui'
import { masteredLabel } from '../model/practiceTexts'
import styles from './MasteredCard.module.css'

export function MasteredCard({ count }: { count: number }) {
  return (
    <section aria-labelledby="practice-mastered" className={styles.card}>
      <span aria-hidden="true" className={styles.icon}>
        <Icon name="trophy" />
      </span>
      <div className={styles.text}>
        <h2 id="practice-mastered" className={styles.heading}>
          <span className={styles.number}>{count}</span>{' '}
          <span className={styles.label}>{masteredLabel(count)}</span>
        </h2>
        <span className={styles.note}>Vuelven a los 60 días para comprobarlas</span>
      </div>
    </section>
  )
}
