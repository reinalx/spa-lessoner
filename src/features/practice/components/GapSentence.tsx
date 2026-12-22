import { Fragment } from 'react'
import { cx } from '@/shared/ui'
import { optionLabel } from '../model/questionView'
import styles from './GapSentence.module.css'

export type GapState = 'empty' | 'active' | 'filled' | 'kept' | 'right' | 'wrong' | 'struck'

export interface Gap {
  state: GapState
  value: string
}

interface GapSentenceProps {
  parts: string[]
  gaps: Gap[]
  compact: boolean
}

function gapLabel({ state, value }: Gap, index: number, total: number): string {
  const name = total > 1 ? `Hueco ${(index + 1).toString()}` : 'Hueco'
  const text = optionLabel(value)
  switch (state) {
    case 'empty':
    case 'active':
      return total > 1 ? `${name}, por completar` : `${name} por completar`
    case 'filled':
    case 'kept':
      return `${name}: ${text}`
    case 'right':
      return `Tu respuesta, correcta: ${text}`
    default:
      return `Tu respuesta, incorrecta: ${text}`
  }
}

export function GapSentence({ parts, gaps, compact }: GapSentenceProps) {
  return (
    <p className={cx(styles.sentence, compact && styles.compact)}>
      {parts.map((part, index) => {
        const gap = gaps[index]
        return (
          <Fragment key={index}>
            {part}
            {gap && (
              <span
                role="img"
                aria-label={gapLabel(gap, index, gaps.length)}
                className={cx(styles.gap, styles[gap.state])}
              >
                {gap.state === 'empty' || gap.state === 'active'
                  ? '\u00a0'
                  : optionLabel(gap.value)}
              </span>
            )}
          </Fragment>
        )
      })}
    </p>
  )
}
