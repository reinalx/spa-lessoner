import { cx, Icon } from '@/shared/ui'
import { TestProgressBar } from './TestProgressBar'
import shared from './practiceTest.module.css'
import styles from './PracticeTestHeader.module.css'

interface PracticeTestHeaderProps {
  number: number
  answered: number
  questions: number
  desktop: boolean
  shortcuts: string
  onExit: () => void
}

export function PracticeTestHeader({
  number,
  answered,
  questions,
  desktop,
  shortcuts,
  onExit,
}: PracticeTestHeaderProps) {
  const count = (
    <span className={styles.count}>
      {number} <span className={styles.total}>de {questions}</span>
    </span>
  )
  const bar = (
    <TestProgressBar
      variant="test"
      answered={answered}
      questions={questions}
      current={number - 1}
    />
  )

  if (desktop) {
    return (
      <header className={styles.wide}>
        <button
          type="button"
          className={cx(shared.press, styles.exit)}
          title="Salir (Esc)"
          aria-haspopup="dialog"
          onClick={onExit}
        >
          <Icon name="close" size={18} strokeWidth={2.5} />
          Salir
        </button>
        <div className={styles.progress}>
          {count}
          {bar}
        </div>
        <span className={styles.shortcuts}>{shortcuts}</span>
      </header>
    )
  }

  return (
    <header className={styles.header}>
      <div className={styles.row}>
        <button
          type="button"
          className={cx(shared.press, styles.close)}
          aria-label="Salir del repaso"
          aria-haspopup="dialog"
          onClick={onExit}
        >
          <Icon name="close" strokeWidth={2.5} />
        </button>
        {count}
      </div>
      {bar}
    </header>
  )
}
