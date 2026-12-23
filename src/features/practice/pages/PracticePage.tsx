import type { ReactNode } from 'react'
import { cx, DESKTOP_QUERY, useMediaQuery } from '@/shared/ui'
import { deviceTimeZone, todayIn } from '@/shared/format/deviceDate'
import type { PracticeSummary } from '../api/practiceApi'
import { PracticeEmpty } from '../components/PracticeEmpty'
import { PracticeFailure } from '../components/PracticeFailure'
import { PracticeSkeleton } from '../components/PracticeSkeleton'
import { LevelsSection } from '../components/progress/LevelsSection'
import { ListFailure } from '../components/progress/ListFailure'
import { PastTestsSection } from '../components/progress/PastTestsSection'
import { ResultsSection } from '../components/progress/ResultsSection'
import { SectionSkeleton } from '../components/progress/SectionSkeleton'
import { StrugglingSection } from '../components/progress/StrugglingSection'
import { ReviewCard } from '../components/ReviewCard'
import { UpToDateCard } from '../components/UpToDateCard'
import { usePracticeProgress } from '../hooks/practiceProgressHooks'
import { usePracticeSummary } from '../hooks/usePracticeSummary'
import { practiceView } from '../model/practiceView'
import styles from './PracticePage.module.css'

export function PracticePage({ emptyAction }: { emptyAction?: ReactNode }) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const summary = usePracticeSummary({ refetchOnMount: 'always' })
  const progress = usePracticeProgress()
  const { data } = summary
  const view = practiceView(summary)
  const retry = () => {
    void summary.refetch()
    void progress.refetch()
  }

  return (
    <div className={styles.page}>
      {desktop && <h1 className={styles.title}>Tests</h1>}
      {view === 'loading' && (
        <>
          <PracticeSkeleton />
          <div className={styles.sections}>
            <SectionSkeleton />
          </div>
        </>
      )}
      {view === 'error' && (
        <div className={styles.enter}>
          <PracticeFailure onRetry={retry} />
        </div>
      )}
      {view === 'empty' && (
        <div className={styles.enter}>
          <PracticeEmpty action={emptyAction} />
        </div>
      )}
      {data && (view === 'due' || view === 'inProgress' || view === 'upToDate') && (
        <>
          <Card summary={data} upToDate={view === 'upToDate'} />
          <Sections progress={progress} />
        </>
      )}
    </div>
  )
}

function Card({ summary, upToDate }: { summary: PracticeSummary; upToDate: boolean }) {
  const today = todayIn(deviceTimeZone(), new Date())

  return (
    <div className={styles.enter}>
      {upToDate ? (
        <UpToDateCard nextReview={summary.nextReview} today={today} />
      ) : (
        <ReviewCard summary={summary} />
      )}
    </div>
  )
}

function Sections({ progress }: { progress: ReturnType<typeof usePracticeProgress> }) {
  const { data, isError, refetch } = progress

  return (
    <div className={styles.sections}>
      {!data && !isError && <SectionSkeleton />}
      {!data && isError && (
        <ListFailure
          message="No se han podido cargar tus repasos."
          onRetry={() => void refetch()}
        />
      )}
      {data && (
        <>
          <LevelsSection progress={data} className={cx(styles.enter, styles.second)} />
          {data.results && (
            <ResultsSection results={data.results} className={cx(styles.enter, styles.third)} />
          )}
          {data.strugglingEntries > 0 && (
            <StrugglingSection
              total={data.strugglingEntries}
              entries={data.topStruggling}
              className={cx(styles.enter, styles.fourth)}
            />
          )}
          <PastTestsSection
            total={data.finishedTests}
            tests={data.lastTests}
            className={cx(styles.enter, styles.fifth)}
          />
        </>
      )}
    </div>
  )
}
