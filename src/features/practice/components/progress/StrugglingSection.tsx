import { cx } from '@/shared/ui'
import type { PracticeEntry } from '../../api/practiceProgressApi'
import { PRACTICE_STRUGGLING_PATH } from '../../paths'
import { RowList, StrugglingRow } from './rows'
import { Section, SectionFooter } from './Section'
import styles from './progress.module.css'

interface StrugglingSectionProps {
  total: number
  entries: readonly PracticeEntry[]
  className?: string
}

export function StrugglingSection({ total, entries, className }: StrugglingSectionProps) {
  return (
    <Section title="Se te resisten" className={className}>
      <div className={cx(styles.card, styles.spread)}>
        <RowList>
          {entries.map((entry) => (
            <StrugglingRow key={entry.entryId} entry={entry} />
          ))}
        </RowList>
        {total > entries.length && (
          <SectionFooter to={PRACTICE_STRUGGLING_PATH}>Ver las {total}</SectionFooter>
        )}
      </div>
    </Section>
  )
}
