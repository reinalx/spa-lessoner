import { Link } from 'react-router'
import { cx, DESKTOP_QUERY, Icon, originState, useMediaQuery } from '@/shared/ui'
import type { PracticeProgress } from '../../api/practiceProgressApi'
import { masteredLabel, masteredNote } from '../../model/practiceTexts'
import { levelSteps } from '../../model/progressView'
import { PRACTICE_MASTERED_PATH } from '../../paths'
import { Section } from './Section'
import styles from './progress.module.css'

export function LevelsSection({
  progress,
  className,
}: {
  progress: PracticeProgress
  className?: string
}) {
  const desktop = useMediaQuery(DESKTOP_QUERY)

  return (
    <Section title="Tus niveles" className={className}>
      <div className={cx(styles.card, styles.spread)}>
        <div className={styles.levels}>
          <p className={styles.note}>Cada acierto sube la entrada de nivel y la aleja más.</p>
          <ol
            aria-label="Cuántas entradas tienes en cada nivel y cuándo vuelven"
            className={styles.steps}
          >
            {levelSteps(progress, desktop).map(({ level, name, term, count, height }) => (
              <li key={name} className={styles.step}>
                <span className={cx(styles.stepCount, count === 0 && styles.none)}>{count}</span>
                <span
                  aria-hidden="true"
                  data-level={count === 0 ? undefined : level}
                  className={styles.bar}
                  style={{ height }}
                />
                <span className={styles.stepText}>
                  <span className={styles.stepName}>{name}</span>
                  <span className={styles.term}>{term}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <Mastered count={progress.masteredEntries} />
      </div>
    </Section>
  )
}

function Mastered({ count }: { count: number }) {
  const content = (
    <>
      <span aria-hidden="true" className={cx(styles.trophy, count === 0 && styles.noTrophy)}>
        <Icon name="trophy" size={20} />
      </span>
      <span className={styles.masteredTexts}>
        <span className={styles.masteredHeading}>
          <span className={styles.masteredCount}>{count}</span>{' '}
          <span className={styles.masteredLabel}>{masteredLabel(count)}</span>
        </span>
        <span className={styles.note}>
          {count === 0 ? 'Se dominan al acertarlas en el nivel 5' : masteredNote(count)}
        </span>
      </span>
    </>
  )

  if (count === 0) return <div className={styles.mastered}>{content}</div>
  return (
    <Link
      to={PRACTICE_MASTERED_PATH}
      state={originState('fromTests')}
      className={cx(styles.row, styles.mastered)}
    >
      {content}
      <span aria-hidden="true" className={styles.chevron}>
        <Icon name="chevron" size={18} />
      </span>
    </Link>
  )
}
