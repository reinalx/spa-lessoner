import { cx } from '@/shared/ui'
import type { SummaryView, TotalKey } from '../model/summaryView'
import entrance from './entrance.module.css'
import tones from './tones.module.css'
import styles from './TotalCards.module.css'

const DOTS: Record<TotalKey, string | undefined> = {
  errors: styles.errors,
  improvements: styles.improvements,
  classes: styles.classes,
}

export function TotalCards({ totals }: { totals: SummaryView['totals'] }) {
  return (
    <section className={cx(styles.totals, entrance.third)} aria-label="Totales">
      {totals.map(({ key, name, value, previous, change }) => (
        <div key={key} role="group" aria-label={name} className={styles.card}>
          <span className={styles.name}>
            <span aria-hidden="true" className={cx(styles.dot, DOTS[key])} />
            {name}
          </span>
          <span className={styles.value}>{value}</span>
          <span className={styles.previous}>{previous}</span>
          {change && <span className={cx(styles.change, tones[change.tone])}>{change.label}</span>}
        </div>
      ))}
    </section>
  )
}
