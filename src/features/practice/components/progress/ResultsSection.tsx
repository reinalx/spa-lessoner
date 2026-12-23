import { dayMonth } from '@/shared/format/dayMonth'
import { cx } from '@/shared/ui'
import type { PracticeResults } from '../../api/practiceProgressApi'
import { resultsChartLabel } from '../../model/progressView'
import { Section } from './Section'
import styles from './progress.module.css'

export function ResultsSection({
  results,
  className,
}: {
  results: PracticeResults
  className?: string
}) {
  const { completedTests, scorePercentage, tests } = results
  const first = tests.at(0)
  const last = tests.at(-1)

  return (
    <Section
      title="Tus resultados"
      aside={<span className={styles.note}>{completedTests} repasos completos</span>}
      className={className}
    >
      <div className={cx(styles.card, styles.results)}>
        <div className={styles.average}>
          <span className={styles.figure}>
            {scorePercentage}
            <span className={styles.figurePercent}>%</span>
          </span>
          <span className={styles.averageTexts}>
            <span className={styles.averageTitle}>de aciertos</span>
            <span className={styles.note}>Últimos {tests.length} repasos completos</span>
          </span>
        </div>
        <div className={styles.chartArea}>
          <div
            role="img"
            aria-label={resultsChartLabel(tests)}
            className={styles.chart}
            style={{ gridTemplateColumns: `repeat(${tests.length.toString()}, minmax(0, 1fr))` }}
          >
            {tests.map((test) => (
              <span key={test.id} className={styles.track}>
                <span
                  className={styles.scoreBar}
                  style={{ height: `${test.scorePercentage.toString()}%` }}
                />
              </span>
            ))}
          </div>
          {first && last && (
            <div aria-hidden="true" className={styles.dates}>
              <span>{dayMonth(new Date(first.finishedAt))}</span>
              <span className={styles.lastDate}>
                {dayMonth(new Date(last.finishedAt))} · {last.scorePercentage}%
              </span>
            </div>
          )}
        </div>
      </div>
    </Section>
  )
}
