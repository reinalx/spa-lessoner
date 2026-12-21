import { Icon } from '@/shared/ui'
import type { PracticeSummary } from '../api/practiceApi'
import { nextReviewDay } from '../model/practiceTexts'
import styles from './UpToDateCard.module.css'

interface UpToDateCardProps {
  nextReview: PracticeSummary['nextReview']
  today: string
}

export function UpToDateCard({ nextReview, today }: UpToDateCardProps) {
  return (
    <section aria-labelledby="practice-up-to-date" className={styles.card}>
      <span aria-hidden="true" className={styles.check}>
        <Icon name="check" size={24} strokeWidth={2.5} />
      </span>
      <h2 id="practice-up-to-date" className={styles.title}>
        Estás al día
      </h2>
      <p className={styles.text}>Nada pendiente por hoy. Lo practicado vuelve cuando toca.</p>
      {nextReview && (
        <p className={styles.next}>
          <Icon name="today" size={20} />
          <span>
            Siguiente repaso: <strong>{nextReviewDay(nextReview.date, today)}</strong>, con{' '}
            {nextReview.entries}
          </span>
        </p>
      )}
    </section>
  )
}
