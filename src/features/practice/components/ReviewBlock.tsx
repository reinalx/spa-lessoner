import type { EntryReviewProps } from '@/features/entries'
import { deviceTimeZone } from '@/shared/format/deviceDate'
import { cx, Icon, Skeleton } from '@/shared/ui'
import { reviewBlock } from '../model/reviewBlock'
import styles from './ReviewBlock.module.css'

export function ReviewBlock({ review }: EntryReviewProps) {
  if (review === undefined) return <Skeleton width="100%" height="118px" radius="12px" />

  const { state, mastered, due, filled, answers } = reviewBlock(
    review,
    deviceTimeZone(),
    new Date(),
  )

  return (
    <section aria-label="Repaso de esta entrada" className={styles.block}>
      <div className={styles.head}>
        <span className={styles.pair}>
          <span className={styles.label}>Repaso</span>
          <span className={styles.value}>
            {mastered && <Icon name="trophy" size={16} />}
            {state}
          </span>
        </span>
        <span className={cx(styles.pair, styles.due)}>
          <span className={styles.label}>Le toca</span>
          <span className={styles.value}>{due}</span>
        </span>
      </div>
      <div aria-hidden="true" className={styles.steps}>
        {[1, 2, 3, 4, 5].map((step) => (
          <span key={step} className={step <= filled ? styles.filled : styles.step} />
        ))}
      </div>
      {answers ? (
        <div className={styles.answers}>
          <Answers {...answers.right} dot={styles.right} />
          <Answers {...answers.wrong} dot={styles.wrong} />
        </div>
      ) : (
        <span className={styles.untried}>Aún no la has repasado</span>
      )}
    </section>
  )
}

function Answers({ count, label, dot }: { count: number; label: string; dot?: string }) {
  return (
    <span className={styles.answer}>
      <span aria-hidden="true" className={cx(styles.dot, dot)} />
      <strong className={styles.count}>{count}</strong> {label}
    </span>
  )
}
