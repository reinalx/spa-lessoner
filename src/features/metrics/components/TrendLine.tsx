import { cx } from '@/shared/ui'
import type { EvolutionView } from '../model/evolutionView'
import swap from './swap.module.css'
import styles from './TrendLine.module.css'
import { VerdictPill } from './VerdictPill'

const HINTS = {
  WEEK: 'Haz clic en una semana de la gráfica para ver sus cifras.',
  MONTH: 'Haz clic en un mes de la gráfica para ver sus cifras.',
} as const

function capitalized(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function TrendLine({ view, desktop }: { view: EvolutionView; desktop: boolean }) {
  const { trend, granularity } = view

  if (trend.kind === 'missing') {
    return (
      <div className={cx(styles.missing, swap.swap)}>
        <span className={styles.missingTitle}>Aún faltan clases para ver tu evolución</span>
        <span className={styles.reason}>{trend.reason}</span>
      </div>
    )
  }

  if (!desktop) {
    return (
      <div className={cx(styles.line, swap.swap)}>
        <VerdictPill verdict={trend.verdict} />
        <span className={styles.sentence}>
          <strong>{trend.title}:</strong> {trend.average} errores por clase, {trend.change}
        </span>
      </div>
    )
  }

  return (
    <div className={cx(styles.column, swap.swap)}>
      <span className={styles.eyebrow}>{trend.title}</span>
      <div className={styles.figure}>
        <span className={styles.value}>{trend.average}</span>
        <span className={styles.unit}>errores por clase</span>
      </div>
      <span className={styles.verdict}>
        <VerdictPill verdict={trend.verdict} />
      </span>
      <span className={styles.change}>{capitalized(trend.change)}</span>
      <span className={styles.hint}>{HINTS[granularity]}</span>
    </div>
  )
}
