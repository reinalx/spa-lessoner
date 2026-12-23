import { cx } from '@/shared/ui'
import type { PastTest } from '../../api/practiceProgressApi'
import { PRACTICE_PAST_TESTS_PATH } from '../../paths'
import { PastTestsEmpty } from '../PastTestsEmpty'
import { PastTestRow, RowList } from './rows'
import { Section, SectionFooter } from './Section'
import styles from './progress.module.css'

interface PastTestsSectionProps {
  total: number
  tests: readonly PastTest[]
  className?: string
}

export function PastTestsSection({ total, tests, className }: PastTestsSectionProps) {
  return (
    <Section title="Repasos anteriores" className={className}>
      {total === 0 ? (
        <PastTestsEmpty />
      ) : (
        <div className={cx(styles.card, styles.spread)}>
          <RowList>
            {tests.map((test) => (
              <PastTestRow key={test.id} test={test} />
            ))}
          </RowList>
          {total > tests.length && (
            <SectionFooter to={PRACTICE_PAST_TESTS_PATH}>Ver los {total}</SectionFooter>
          )}
        </div>
      )}
    </Section>
  )
}
