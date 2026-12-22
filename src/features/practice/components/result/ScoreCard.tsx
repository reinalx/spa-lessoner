import { useEffect, useRef, type ReactNode } from 'react'
import { cx, Icon } from '@/shared/ui'
import type { PracticeResult } from '../../api/practiceTestsApi'
import {
  formatElapsed,
  incompleteLabel,
  isIncomplete,
  resultDetail,
  resultLegend,
  resultMessage,
  resultSegments,
} from '../../model/practiceResultView'
import { ResultBar } from './ResultBar'
import { SEGMENT_CLASSES } from './segmentClasses'
import motionStyles from './entrance.module.css'
import styles from './ScoreCard.module.css'

interface ScoreCardProps {
  result: PracticeResult
  wide: boolean
  instant: boolean
  celebrating: boolean
  onCelebrated: () => void
  aside?: ReactNode
}

export function ScoreCard({
  result,
  wide,
  instant,
  celebrating,
  onCelebrated,
  aside,
}: ScoreCardProps) {
  const title = useRef<HTMLHeadingElement>(null)
  const { perfect } = result
  const enters = !perfect && !instant
  const chip = isIncomplete(result) && (
    <span className={styles.chip}>{incompleteLabel(result)}</span>
  )

  // Announces the result, and leaves no button under an Intro coming from the last question.
  useEffect(() => {
    title.current?.focus({ preventScroll: true })
  }, [])

  return (
    <section
      aria-labelledby="result-title"
      data-perfect={perfect || undefined}
      data-celebrating={celebrating || undefined}
      className={cx(
        styles.card,
        wide && styles.band,
        perfect && styles.perfect,
        (enters || celebrating) && motionStyles.enter,
      )}
    >
      {!wide && chip}
      <p
        role="img"
        aria-label={`${result.scorePercentage.toString()} % de aciertos`}
        className={cx(styles.score, celebrating && styles.jump)}
      >
        {result.scorePercentage}
        <span className={styles.percent}>%</span>
      </p>
      <div className={styles.summary}>
        {wide && chip}
        <div className={styles.message}>
          <h1 ref={title} id="result-title" tabIndex={-1} className={styles.title}>
            {resultMessage(result)}
          </h1>
          <p className={styles.detail}>{resultDetail(result)}</p>
        </div>
        <ResultBar
          segments={resultSegments(result)}
          animation={celebrating ? 'celebrate' : enters ? 'enter' : 'none'}
          onCelebrated={onCelebrated}
        />
        <p className={styles.legend}>
          {resultLegend(result).map(({ grade, text }) => (
            <span key={grade} className={styles.entry}>
              <span aria-hidden="true" className={cx(styles.dot, SEGMENT_CLASSES[grade])} />
              {text}
            </span>
          ))}
          <span className={styles.time}>
            <Icon name="clock" size={14} />
            {formatElapsed(result.elapsedMs)}
          </span>
        </p>
      </div>
      {aside}
    </section>
  )
}
