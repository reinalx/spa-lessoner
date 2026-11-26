import { HighlightedText, shiftRanges, type TextRange } from '@/shared/ui'
import { markCorrection } from '../model/correctionMarks'
import styles from './CorrectedPhrase.module.css'

interface CorrectedPhraseProps {
  original: string
  corrected: string
  ranges?: readonly TextRange[]
}

export function CorrectedPhrase({ original, corrected, ranges = [] }: CorrectedPhraseProps) {
  const { before, marked, after } = markCorrection(original, corrected)
  const markedStart = before.length
  const afterStart = markedStart + marked.length

  return (
    <span className={styles.phrase}>
      <HighlightedText text={before} ranges={ranges} />
      {marked && (
        <mark className={styles.mark}>
          <HighlightedText text={marked} ranges={shiftRanges(ranges, markedStart)} />
        </mark>
      )}
      <HighlightedText text={after} ranges={shiftRanges(ranges, afterStart)} />
    </span>
  )
}
