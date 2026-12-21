import { Link } from 'react-router'
import { Icon, type IconName } from '@/shared/ui'
import { cx } from '@/shared/ui'
import type { PracticeSummary } from '../api/practiceApi'
import { answeredOf, questionsLeft, unpracticedClasses } from '../model/practiceTexts'
import { PRACTICE_TEST_PATH } from '../paths'
import { ReviewSplitBar } from './ReviewSplitBar'
import { TestProgressBar } from './TestProgressBar'
import styles from './ReviewCard.module.css'

interface Presentation {
  chip: string
  icon: IconName
  line: string
  figure: string
  figureText: string
  action: string
  note: string
}

function presentation(summary: PracticeSummary): Presentation {
  const { inProgressTest } = summary
  if (inProgressTest) {
    return {
      chip: 'Repaso a medias',
      icon: 'pause',
      line: 'Sigue donde lo dejaste',
      figure: inProgressTest.answered.toString(),
      figureText: answeredOf(inProgressTest.questions),
      action: 'Continuar repaso',
      note: 'Puedes abandonarlo desde dentro',
    }
  }
  return {
    chip: summary.reminder ? 'Te toca repasar' : 'Para hoy',
    icon: summary.reminder ? 'repeat' : 'today',
    line: summary.reminder
      ? unpracticedClasses(summary.finishedClassesSinceLastPractice)
      : 'Repasa cuando te venga bien',
    figure: summary.dueEntries.toString(),
    figureText: 'para repasar',
    action: 'Empezar repaso',
    note: 'Hasta 20 preguntas',
  }
}

export function ReviewCard({ summary }: { summary: PracticeSummary }) {
  const { inProgressTest } = summary
  const highlighted = summary.reminder && !inProgressTest
  const text = presentation(summary)

  return (
    <section
      aria-labelledby="practice-review"
      className={cx(styles.card, highlighted && styles.highlighted)}
    >
      <div className={styles.head}>
        <span className={styles.chip}>
          <Icon name={text.icon} size={15} strokeWidth={2.5} />
          {text.chip}
        </span>
        <span className={styles.line}>{text.line}</span>
      </div>
      <div className={styles.body}>
        <div className={styles.figure}>
          <h2 id="practice-review" className={styles.heading}>
            <span className={styles.number}>{text.figure}</span>{' '}
            <span className={styles.numberText}>{text.figureText}</span>
          </h2>
          {inProgressTest ? (
            <>
              <TestProgressBar
                answered={inProgressTest.answered}
                questions={inProgressTest.questions}
              />
              <p className={styles.left}>
                {questionsLeft(inProgressTest.answered, inProgressTest.questions)}
              </p>
            </>
          ) : (
            <ReviewSplitBar newCount={summary.newEntries} recallCount={summary.recallEntries} />
          )}
        </div>
        <div className={styles.action}>
          <Link to={PRACTICE_TEST_PATH} className={styles.button}>
            {text.action}
            <Icon name="arrowRight" size={20} strokeWidth={2.5} />
          </Link>
          <span className={styles.note}>{text.note}</span>
        </div>
      </div>
    </section>
  )
}
