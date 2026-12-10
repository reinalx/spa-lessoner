import { cx } from '@/shared/ui'
import type { Verdict } from '../model/summaryView'
import tones from './tones.module.css'
import styles from './VerdictPill.module.css'

export function VerdictPill({ verdict }: { verdict: Verdict }) {
  return (
    <span className={cx(styles.pill, tones[verdict.tone])}>
      <span aria-hidden="true">{verdict.arrow}</span>
      {verdict.label}
    </span>
  )
}
