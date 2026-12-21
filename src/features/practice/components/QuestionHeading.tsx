import { cx, Icon } from '@/shared/ui'
import type { PracticeQuestion } from '../api/practiceTestsApi'
import styles from './QuestionHeading.module.css'

interface QuestionHeadingProps {
  entryType: PracticeQuestion['entryType']
  title: string
  hint: boolean
  compact: boolean
}

export function QuestionHeading({ entryType, title, hint, compact }: QuestionHeadingProps) {
  const improvement = entryType === 'IMPROVEMENT'

  return (
    <div className={cx(styles.heading, compact && styles.compact)}>
      <span className={styles.chips}>
        <span className={cx(styles.chip, improvement ? styles.improvement : styles.error)}>
          <Icon name={improvement ? 'improvement' : 'close'} size={13} strokeWidth={2.5} />
          {improvement ? 'Mejora' : 'Error'}
        </span>
        {hint && (
          <span className={cx(styles.chip, styles.hint)}>
            <Icon name="bulb" size={13} strokeWidth={2.5} />
            Con pista
          </span>
        )}
      </span>
      <h1 className={styles.title}>{title}</h1>
    </div>
  )
}
