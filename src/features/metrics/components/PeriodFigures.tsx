import { useId } from 'react'
import { cx, Icon } from '@/shared/ui'
import type { DayRange } from '../model/periods'
import type { EvolutionView, PeriodView } from '../model/evolutionView'
import styles from './PeriodFigures.module.css'
import swap from './swap.module.css'
import { VerdictPill } from './VerdictPill'

const EMPTY = {
  WEEK: 'Esa semana no hubo clases ni apuntaste nada.',
  MONTH: 'Este mes no hubo clases ni apuntaste nada.',
} as const

interface PeriodFiguresProps {
  period: PeriodView
  granularity: EvolutionView['granularity']
  onClose: () => void
  onOpenEntries: (range: DayRange) => void
}

export function PeriodFigures({ period, granularity, onClose, onOpenEntries }: PeriodFiguresProps) {
  const titleId = useId()
  const { name, inProgress, detail, isGap, average, errors, improvements, comparison, records } =
    period

  return (
    <section aria-labelledby={titleId} className={cx(styles.figures, swap.swap)}>
      <div className={styles.head}>
        <div className={styles.titles}>
          <div className={styles.nameRow}>
            <h3 id={titleId} className={styles.name}>
              {name}
            </h3>
            {inProgress && <span className={styles.badge}>En curso</span>}
          </div>
          <span className={styles.detail}>{detail}</span>
        </div>
        <button
          type="button"
          aria-label="Cerrar las cifras"
          className={styles.close}
          onClick={onClose}
        >
          <Icon name="close" size={20} strokeWidth={2.2} />
        </button>
      </div>
      {isGap ? (
        <p className={styles.empty}>{EMPTY[granularity]}</p>
      ) : (
        <>
          <dl className={styles.totals}>
            <div>
              <dt>Por clase</dt>
              <dd>{average}</dd>
            </div>
            <div>
              <dt>
                <span aria-hidden="true" className={cx(styles.dot, styles.errors)} />
                Errores
              </dt>
              <dd>{errors}</dd>
            </div>
            <div>
              <dt>
                <span aria-hidden="true" className={cx(styles.dot, styles.improvements)} />
                Mejoras
              </dt>
              <dd>{improvements}</dd>
            </div>
          </dl>
          {comparison && (
            <div className={styles.comparison}>
              <VerdictPill verdict={comparison.verdict} />
              <span>{comparison.sentence}</span>
            </div>
          )}
          {records && (
            <button
              type="button"
              className={styles.records}
              onClick={() => {
                onOpenEntries(records.range)
              }}
            >
              {records.label}
              <Icon name="arrowRight" size={18} strokeWidth={2.2} />
            </button>
          )}
        </>
      )}
    </section>
  )
}
