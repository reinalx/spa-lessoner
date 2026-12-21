import { usePracticeSummary } from '../hooks/usePracticeSummary'
import styles from './PracticeNavIndicators.module.css'

function useReminder(): boolean {
  const { data } = usePracticeSummary()
  return data?.reminder ?? false
}

export function PracticeNavDot() {
  if (!useReminder()) return null

  return <span className={styles.badge} aria-hidden="true" />
}

export function PracticeNavRowDot() {
  if (!useReminder()) return null

  return <span className={styles.rowDot} aria-hidden="true" />
}

export function PracticeNavLabel() {
  if (!useReminder()) return null

  return <span className="visually-hidden">, te toca repasar</span>
}
