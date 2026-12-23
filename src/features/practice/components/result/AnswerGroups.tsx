import { useState } from 'react'
import { Link } from 'react-router'
import { entryDetailFromPractice, entryDetailPath } from '@/features/entries'
import { cx, HighlightedText, Icon, motion, type IconName } from '@/shared/ui'
import type { PracticeAnswer, PracticeResult } from '../../api/practiceTestsApi'
import { answerGroups, responseText, type Grade } from '../../model/practiceResultView'
import entrance from './entrance.module.css'
import styles from './AnswerGroups.module.css'

const MARKS: Record<Grade, { icon: IconName; className: string | undefined }> = {
  WRONG: { icon: 'close', className: styles.failed },
  CORRECT_WITH_HINT: { icon: 'bulb', className: styles.hinted },
  CORRECT: { icon: 'check', className: styles.right },
}

function Answer({ answer }: { answer: PracticeAnswer }) {
  const content = (
    <span className={styles.texts}>
      <span className={styles.sentence}>
        <HighlightedText
          text={answer.sentence}
          ranges={answer.changes}
          markClassName={styles.mark}
        />
      </span>
      {answer.grade === 'WRONG' && (
        <span className={styles.said}>
          <Icon name="close" size={12} strokeWidth={3} />
          Respondiste <span className={styles.response}>{responseText(answer.response)}</span>
        </span>
      )}
    </span>
  )

  if (answer.entryId === null) return <div className={styles.answer}>{content}</div>
  return (
    <Link
      to={entryDetailPath(answer.entryId)}
      state={entryDetailFromPractice}
      className={cx(styles.answer, styles.link)}
    >
      {content}
      <span aria-hidden="true" className={styles.arrow}>
        <Icon name="chevron" size={18} />
      </span>
    </Link>
  )
}

interface AnswerGroupsProps {
  result: PracticeResult
  open: readonly Grade[]
  instant: boolean
  // Whether the last action came from the keyboard, which is never animated.
  byKeyboard: () => boolean
  onToggle: (grade: Grade) => void
}

export function AnswerGroups({ result, open, instant, byKeyboard, onToggle }: AnswerGroupsProps) {
  // Only the group just opened by hand unfolds: the ones found open are already there.
  const [toggled, setToggled] = useState<{ grade: Grade; animated: boolean } | null>(null)

  return (
    <section
      aria-labelledby="result-answers"
      className={cx(styles.section, !instant && entrance.enter, !instant && entrance.second)}
    >
      <h2 id="result-answers" className={styles.heading}>
        Tus respuestas
      </h2>
      <div className={styles.box}>
        {answerGroups(result).map(({ grade, name, answers }) => {
          const expanded = open.includes(grade)
          const animated = toggled?.grade === grade && toggled.animated
          return (
            <div key={grade} className={styles.group}>
              <button
                type="button"
                aria-expanded={expanded}
                className={styles.toggle}
                onClick={() => {
                  setToggled({ grade, animated: !byKeyboard() })
                  onToggle(grade)
                }}
              >
                <span aria-hidden="true" className={cx(styles.badge, MARKS[grade].className)}>
                  <Icon name={MARKS[grade].icon} size={16} strokeWidth={2.5} />
                </span>
                <span className={styles.name}>{name}</span>
                <span className={styles.count}>{answers.length}</span>
                <span
                  aria-hidden="true"
                  data-animated={animated || undefined}
                  className={cx(styles.chevron, expanded && styles.turned)}
                >
                  <Icon name="chevronDown" size={18} />
                </span>
              </button>
              {expanded && (
                <div className={animated ? motion.unfold : undefined}>
                  <div>
                    <ul className={styles.list}>
                      {answers.map((answer) => (
                        <li key={answer.questionId} className={styles.item}>
                          <Answer answer={answer} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
