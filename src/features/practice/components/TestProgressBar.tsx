import styles from './TestProgressBar.module.css'

interface TestProgressBarProps {
  answered: number
  questions: number
}

export function TestProgressBar({ answered, questions }: TestProgressBarProps) {
  return (
    <div
      role="progressbar"
      aria-label="Progreso del repaso"
      aria-valuemin={0}
      aria-valuemax={questions}
      aria-valuenow={answered}
      className={styles.bar}
      style={{ gridTemplateColumns: `repeat(${questions.toString()}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: questions }, (_, index) => (
        <span key={index} className={index < answered ? styles.done : styles.pending} />
      ))}
    </div>
  )
}
