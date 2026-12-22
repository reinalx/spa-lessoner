import type { Segment } from '../../model/practiceResultView'
import styles from './ScoreCard.module.css'

export const SEGMENT_CLASSES: Record<Segment, string | undefined> = {
  CORRECT: styles.right,
  CORRECT_WITH_HINT: styles.hinted,
  WRONG: styles.wrong,
  UNANSWERED: styles.unanswered,
}
