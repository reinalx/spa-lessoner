import { newLabel, RECALL_LABEL } from '../model/practiceTexts'
import styles from './ReviewSplitBar.module.css'

interface ReviewSplitBarProps {
  newCount: number
  recallCount: number
}

export function ReviewSplitBar({ newCount, recallCount }: ReviewSplitBarProps) {
  return (
    <div className={styles.split}>
      <div aria-hidden="true" className={styles.bar}>
        {newCount > 0 && <span className={styles.new} style={{ flex: newCount }} />}
        {recallCount > 0 && <span className={styles.recall} style={{ flex: recallCount }} />}
      </div>
      <div className={styles.legend}>
        {newCount > 0 && (
          <span className={styles.item}>
            <span aria-hidden="true" className={styles.newDot} />
            <strong>{newCount}</strong>
            {` ${newLabel(newCount)}`}
          </span>
        )}
        {recallCount > 0 && (
          <span className={styles.item}>
            <span aria-hidden="true" className={styles.recallDot} />
            <strong>{recallCount}</strong>
            {` ${RECALL_LABEL}`}
          </span>
        )}
      </div>
    </div>
  )
}
