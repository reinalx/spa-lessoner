import { cx, HighlightedText, Icon } from '@/shared/ui'
import type { PracticeResult } from '../../api/practiceTestsApi'
import entrance from './entrance.module.css'
import styles from './Achievements.module.css'

export function Achievements({ result, instant }: { result: PracticeResult; instant: boolean }) {
  const mastered = result.answers.filter((answer) => answer.mastered)
  const restarted = result.answers.filter((answer) => answer.restarted).length
  if (mastered.length === 0 && restarted === 0) return null

  return (
    <section
      aria-labelledby="result-achievements"
      className={cx(styles.section, !instant && entrance.enter, !instant && entrance.third)}
    >
      <h2 id="result-achievements" className={styles.heading}>
        {mastered.length > 0 ? 'Lo que has conseguido' : 'Para seguir practicando'}
      </h2>
      {mastered.length > 0 && (
        <div className={styles.mastered}>
          <div className={styles.row}>
            <span aria-hidden="true" className={styles.icon}>
              <Icon name="cup" size={20} />
            </span>
            <span className={styles.texts}>
              <span className={styles.title}>
                {mastered.length === 1 ? '1 dominada' : `${mastered.length.toString()} dominadas`}
              </span>
              <span className={styles.note}>
                {mastered.length === 1
                  ? 'Vuelve a los 60 días para comprobarla'
                  : 'Vuelven a los 60 días para comprobarlas'}
              </span>
            </span>
          </div>
          <ul className={styles.sentences}>
            {mastered.map((answer) => (
              <li key={answer.questionId}>
                <HighlightedText
                  text={answer.sentence}
                  ranges={answer.changes}
                  markClassName={styles.mark}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
      {restarted > 0 && (
        <div className={cx(styles.row, styles.restarted)}>
          <span aria-hidden="true" className={styles.icon}>
            <Icon name="restart" size={20} />
          </span>
          <span className={styles.texts}>
            <span className={styles.title}>
              {restarted === 1 ? '1 vuelve a empezar' : `${restarted.toString()} vuelven a empezar`}
            </span>
            <span className={styles.note}>
              {restarted === 1 ? 'La verás pronto otra vez' : 'Las verás pronto otra vez'}
            </span>
          </span>
        </div>
      )}
    </section>
  )
}
