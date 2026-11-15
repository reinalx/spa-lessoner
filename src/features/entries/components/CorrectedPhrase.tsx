import { markCorrection } from '../model/correctionMarks'
import styles from './CorrectedPhrase.module.css'

export function CorrectedPhrase({ original, corrected }: { original: string; corrected: string }) {
  const { before, marked, after } = markCorrection(original, corrected)

  return (
    <span className={styles.phrase}>
      {before}
      {marked && <mark className={styles.mark}>{marked}</mark>}
      {after}
    </span>
  )
}
