import { Button, Icon } from '@/shared/ui'
import { pendingLabel } from '../model/classSessionSummary'
import styles from './PendingEntriesCard.module.css'

interface PendingEntriesCardProps {
  pendingCount: number
  onComplete: () => void
}

export function PendingEntriesCard({ pendingCount, onComplete }: PendingEntriesCardProps) {
  const { title, hint } = pendingLabel(pendingCount)

  return (
    <section className={styles.card} aria-labelledby="pending-entries">
      <div className={styles.text}>
        <span className={styles.icon} aria-hidden="true">
          <Icon name="edit" size={18} />
        </span>
        <div className={styles.copy}>
          <h2 id="pending-entries" className={styles.title}>
            {title}
          </h2>
          <p className={styles.hint}>{hint}</p>
        </div>
      </div>
      <Button size="large" fullWidth onClick={onComplete}>
        Completarlas ahora
      </Button>
    </section>
  )
}
