import type { EntryKind } from '@/features/entries'
import { cx } from '@/shared/ui'
import { countWord } from '../model/classSessionEntries'
import styles from './EntryCounters.module.css'

interface EntryCountersProps {
  errorCount: number
  improvementCount: number
  stacked?: boolean
}

export function EntryCounters({
  errorCount,
  improvementCount,
  stacked = false,
}: EntryCountersProps) {
  return (
    <div className={cx(styles.counters, stacked && styles.stacked)}>
      <Counter kind="error" count={errorCount} />
      <Counter kind="improvement" count={improvementCount} />
    </div>
  )
}

function Counter({ kind, count }: { kind: EntryKind; count: number }) {
  const word = countWord(count, kind)

  return (
    <div
      role="group"
      aria-label={`${count.toString()} ${word}`}
      className={cx(styles.counter, styles[kind])}
    >
      <span className={styles.value} aria-hidden="true">
        {count}
      </span>
      <span className={styles.word} aria-hidden="true">
        {word}
      </span>
    </div>
  )
}
