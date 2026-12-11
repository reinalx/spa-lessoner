import { cx } from '@/shared/ui'
import type { Verdict } from '../model/summaryView'
import tones from './tones.module.css'
import styles from './VerdictPill.module.css'

interface VerdictPillProps {
  verdict: Verdict
  compact?: boolean
}

export function VerdictPill({ verdict, compact = false }: VerdictPillProps) {
  return (
    <span className={cx(styles.pill, compact && styles.compact, tones[verdict.tone])}>
      {verdict.arrow && <span aria-hidden="true">{verdict.arrow}</span>}
      {verdict.label}
    </span>
  )
}
