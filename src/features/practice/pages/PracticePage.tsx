import type { ReactNode } from 'react'
import { cx, DESKTOP_QUERY, useMediaQuery } from '@/shared/ui'
import { deviceTimeZone, todayIn } from '@/shared/format/deviceDate'
import type { PracticeSummary } from '../api/practiceApi'
import { PastTestsEmpty } from '../components/PastTestsEmpty'
import { PracticeEmpty } from '../components/PracticeEmpty'
import { PracticeFailure } from '../components/PracticeFailure'
import { PracticeSkeleton } from '../components/PracticeSkeleton'
import { ProgressBand } from '../components/ProgressBand'
import { ReviewCard } from '../components/ReviewCard'
import { UpToDateCard } from '../components/UpToDateCard'
import { usePracticeSummary } from '../hooks/usePracticeSummary'
import { practiceView } from '../model/practiceView'
import styles from './PracticePage.module.css'

export function PracticePage({ emptyAction }: { emptyAction?: ReactNode }) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const { data, isError, refetch } = usePracticeSummary({ refetchOnMount: 'always' })
  const view = practiceView({ data, isError })

  return (
    <div className={styles.page}>
      {desktop && <h1 className={styles.title}>Tests</h1>}
      {view === 'loading' && <PracticeSkeleton />}
      {view === 'error' && (
        <div className={styles.enter}>
          <PracticeFailure onRetry={() => void refetch()} />
        </div>
      )}
      {view === 'empty' && (
        <div className={styles.enter}>
          <PracticeEmpty action={emptyAction} />
        </div>
      )}
      {data && (view === 'due' || view === 'inProgress' || view === 'upToDate') && (
        <Overview summary={data} upToDate={view === 'upToDate'} />
      )}
    </div>
  )
}

function Overview({ summary, upToDate }: { summary: PracticeSummary; upToDate: boolean }) {
  const today = todayIn(deviceTimeZone(), new Date())

  return (
    <>
      <div className={styles.enter}>
        {upToDate ? (
          <UpToDateCard nextReview={summary.nextReview} today={today} />
        ) : (
          <ReviewCard summary={summary} />
        )}
      </div>
      <div className={cx(styles.enter, styles.second)}>
        <ProgressBand mastered={summary.masteredEntries} />
      </div>
      <div className={cx(styles.enter, styles.third)}>
        <PastTestsEmpty />
      </div>
    </>
  )
}
