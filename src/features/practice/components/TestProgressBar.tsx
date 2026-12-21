import { cx } from '@/shared/ui'
import styles from './TestProgressBar.module.css'

interface TestProgressBarProps {
  answered: number
  questions: number
  current?: number
  variant?: 'card' | 'test'
}

export function TestProgressBar({
  answered,
  questions,
  current,
  variant = 'card',
}: TestProgressBarProps) {
  const segment = (index: number) => {
    if (index < answered) return styles.done
    return index === current ? styles.current : styles.pending
  }

  return (
    <div
      role="progressbar"
      aria-label="Progreso del repaso"
      aria-valuemin={0}
      aria-valuemax={questions}
      aria-valuenow={answered}
      className={cx(styles.bar, variant === 'test' && styles.test)}
      style={{ gridTemplateColumns: `repeat(${questions.toString()}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: questions }, (_, index) => (
        <span key={index} className={segment(index)} />
      ))}
    </div>
  )
}
