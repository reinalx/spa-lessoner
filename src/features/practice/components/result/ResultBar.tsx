import { useEffect, useEffectEvent, type CSSProperties } from 'react'
import { cx, REDUCED_MOTION_QUERY, useMediaQuery } from '@/shared/ui'
import { CONFETTI_END_MS, confetti } from '../../model/confetti'
import type { Segment } from '../../model/practiceResultView'
import { SEGMENT_CLASSES } from './segmentClasses'
import styles from './ScoreCard.module.css'

interface ResultBarProps {
  segments: Segment[]
  animation: 'none' | 'enter' | 'celebrate'
  onCelebrated: () => void
}

function cssVariables(values: Record<string, string>): CSSProperties {
  return Object.fromEntries(Object.entries(values).map(([name, value]) => [`--${name}`, value]))
}

export function ResultBar({ segments, animation, onCelebrated }: ResultBarProps) {
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY)
  const celebrating = animation === 'celebrate'
  const finish = useEffectEvent(onCelebrated)

  useEffect(() => {
    if (!celebrating) return
    const timer = setTimeout(finish, CONFETTI_END_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [celebrating])

  return (
    <div aria-hidden="true" className={styles.bar} data-testid="result-bar">
      <div
        className={styles.segments}
        style={{ gridTemplateColumns: `repeat(${segments.length.toString()}, minmax(0, 1fr))` }}
      >
        {segments.map((segment, index) => (
          <span
            key={index}
            data-segment={segment}
            className={cx(
              SEGMENT_CLASSES[segment],
              animation === 'enter' && styles.segmentEnter,
              celebrating && styles.segmentLight,
            )}
            style={
              animation === 'none'
                ? undefined
                : { animationDelay: `${(120 + index * 25).toString()}ms` }
            }
          />
        ))}
      </div>
      {celebrating && !reducedMotion && (
        <div className={styles.confetti}>
          {confetti.map((piece, index) => (
            <span
              key={index}
              data-confetti=""
              className={styles.drift}
              style={{
                left: piece.left,
                animationDelay: piece.delay,
                ...cssVariables({ x: piece.x }),
              }}
            >
              <span
                className={styles.flight}
                style={{
                  width: piece.width,
                  background: piece.color,
                  animationDelay: piece.delay,
                  ...cssVariables({ rise: piece.rise, fall: piece.fall, spin: piece.spin }),
                }}
              />
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
