import { useId } from 'react'
import { cx } from '@/shared/ui'
import type { SummaryView } from '../model/summaryView'
import { VerdictPill } from './VerdictPill'
import entrance from './entrance.module.css'
import styles from './RatioCard.module.css'

export function RatioCard({ ratio }: { ratio: SummaryView['ratio'] }) {
  const titleId = useId()

  return (
    <section className={cx(styles.card, entrance.second)} aria-labelledby={titleId}>
      <div className={styles.heading}>
        <h2 id={titleId} className={styles.title}>
          Errores frente a mejoras
        </h2>
        {ratio.verdict && <VerdictPill verdict={ratio.verdict} />}
      </div>
      <p className={styles.figure}>
        <span className={styles.value}>{ratio.value}</span>{' '}
        <span>
          errores por cada mejora
          {ratio.previous !== null && (
            <span className={styles.previous}>{` · antes ${ratio.previous}`}</span>
          )}
        </span>
      </p>
      <div>
        <div className={styles.bar} aria-hidden="true">
          <span style={{ transform: `scaleX(${String(ratio.errorShare)})` }} />
        </div>
        <div className={styles.legend}>
          <span className={styles.errors}>{ratio.errorsLabel}</span>
          <span className={styles.improvements}>{ratio.improvementsLabel}</span>
        </div>
      </div>
    </section>
  )
}
