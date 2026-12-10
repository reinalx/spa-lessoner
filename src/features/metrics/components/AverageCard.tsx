import { useId } from 'react'
import { cx } from '@/shared/ui'
import type { AverageBar, SummaryView } from '../model/summaryView'
import { VerdictPill } from './VerdictPill'
import entrance from './entrance.module.css'
import styles from './AverageCard.module.css'

export function AverageCard({ average }: { average: SummaryView['average'] }) {
  const titleId = useId()
  const { value, verdict, sentence, bar } = average

  return (
    <section className={cx(styles.card, entrance.first)} aria-labelledby={titleId}>
      <div className={styles.heading}>
        <h2 id={titleId} className={styles.title}>
          Errores por clase
        </h2>
        {verdict && <VerdictPill verdict={verdict} />}
      </div>
      <div className={styles.figure}>
        {value === null ? (
          <p className={styles.noClasses}>Sin clases</p>
        ) : (
          <p className={styles.value}>{value}</p>
        )}
        <p className={styles.sentence}>{sentence}</p>
      </div>
      {bar && <ComparisonBar {...bar} />}
    </section>
  )
}

function ComparisonBar({
  previousLabel,
  currentLabel,
  previousPosition,
  currentPosition,
}: AverageBar) {
  const start = Math.min(previousPosition, currentPosition)
  const length = Math.abs(previousPosition - currentPosition) / 100

  return (
    <div className={styles.bar} aria-hidden="true">
      <span className={styles.track} />
      <span
        className={styles.change}
        style={{ transform: `translateX(${String(start)}%) scaleX(${String(length)})` }}
      />
      <span
        className={styles.position}
        style={{ transform: `translateX(${String(previousPosition)}%)` }}
      >
        <span className={styles.previousDot} />
        <span className={styles.previousLabel}>antes {previousLabel}</span>
      </span>
      <span
        className={styles.position}
        style={{ transform: `translateX(${String(currentPosition)}%)` }}
      >
        <span className={styles.currentDot} />
        <span className={styles.currentLabel}>ahora {currentLabel}</span>
      </span>
    </div>
  )
}
