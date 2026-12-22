import { useEffect, useEffectEvent, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { ApiError } from '@/shared/api/ApiError'
import { deviceTimeZone } from '@/shared/format/deviceDate'
import { DESKTOP_QUERY, Icon, useMediaQuery } from '@/shared/ui'
import type { PracticeResult } from '../api/practiceTestsApi'
import { Achievements } from '../components/result/Achievements'
import { AnswerGroups } from '../components/result/AnswerGroups'
import { NextStep } from '../components/result/NextStep'
import { ResultFailure, ResultSkeleton } from '../components/result/ResultPlaceholders'
import { ScoreCard } from '../components/result/ScoreCard'
import { usePracticeResult } from '../hooks/practiceTestHooks'
import { usePracticeSummary } from '../hooks/usePracticeSummary'
import { usedKeyboard } from '../model/lastInput'
import { resultDay, type Grade } from '../model/practiceResultView'
import { resultHistory } from '../model/resultHistory'
import { PRACTICE_PATH, PRACTICE_TEST_PATH } from '../paths'
import styles from './PracticeResultPage.module.css'

function useEscape(onEscape: () => void) {
  const handle = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.repeat || event.defaultPrevented) return
    if (event.ctrlKey || event.metaKey || event.altKey) return
    event.preventDefault()
    onEscape()
  })

  useEffect(() => {
    window.addEventListener('keydown', handle)
    return () => {
      window.removeEventListener('keydown', handle)
    }
  }, [])
}

export function PracticeResultPage() {
  const { testId = '' } = useParams()
  const location = useLocation()
  const { pathname } = location
  const navigate = useNavigate()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const history = resultHistory(location.state)
  const byKeyboard = () => desktop && usedKeyboard()
  const [instant] = useState(byKeyboard)
  const [celebrating, setCelebrating] = useState(() => history.justFinished === true)
  const result = usePracticeResult(testId)
  const summary = usePracticeSummary({ refetchOnMount: 'always' })
  const leave = () => void navigate(PRACTICE_PATH)

  useEscape(leave)

  // Read once: reloading or coming back must not celebrate again.
  const forgetJustFinished = useEffectEvent(() => {
    if (!history.justFinished) return
    void navigate(pathname, { replace: true, state: { ...history, justFinished: false } })
  })
  useEffect(() => {
    forgetJustFinished()
  }, [])

  if (result.error instanceof ApiError && result.error.status === 404) {
    return <Navigate to={PRACTICE_PATH} replace />
  }

  const data = result.data
  const open = history.openGroups ?? []
  const toggle = (grade: Grade) => {
    const openGroups = open.includes(grade)
      ? open.filter((other) => other !== grade)
      : [...open, grade]
    void navigate(pathname, { replace: true, state: { openGroups } })
  }

  const nextStep = (
    <NextStep
      wide={desktop}
      instant={instant}
      loading={!summary.isFetchedAfterMount}
      // Cached figures are from before the review, so a failed request shows none.
      summary={summary.isError ? undefined : summary.data}
      onStart={() => void navigate(PRACTICE_TEST_PATH)}
      onLeave={leave}
    />
  )
  const scoreCard = (loaded: PracticeResult) => (
    <ScoreCard
      result={loaded}
      wide={desktop}
      instant={instant}
      celebrating={celebrating && loaded.perfect}
      onCelebrated={() => {
        setCelebrating(false)
      }}
      aside={desktop ? nextStep : undefined}
    />
  )
  const answers = (loaded: PracticeResult) => (
    <AnswerGroups
      result={loaded}
      open={open}
      instant={instant}
      byKeyboard={byKeyboard}
      onToggle={toggle}
    />
  )

  return (
    <div className={styles.screen}>
      <header className={desktop ? styles.wideHeader : styles.header}>
        {desktop ? (
          <button type="button" className={styles.exit} onClick={leave}>
            <Icon name="close" size={18} strokeWidth={2.5} />
            Volver a Tests
            <kbd aria-hidden="true" className={styles.kbd}>
              Esc
            </kbd>
          </button>
        ) : (
          <button
            type="button"
            aria-label="Volver a Tests"
            className={styles.close}
            onClick={leave}
          >
            <Icon name="close" strokeWidth={2.5} />
          </button>
        )}
        <span className={styles.day}>
          {data ? `Repaso · ${resultDay(data.finishedAt, deviceTimeZone(), new Date())}` : 'Repaso'}
        </span>
      </header>

      {!data && result.isError && (
        <ResultFailure onRetry={() => void result.refetch()} onLeave={leave} />
      )}
      {!data && !result.isError && <ResultSkeleton wide={desktop} />}
      {data && (
        <main className={desktop ? styles.wide : styles.main}>
          {scoreCard(data)}
          {desktop ? (
            <div className={styles.columns}>
              {answers(data)}
              <Achievements result={data} instant={instant} />
            </div>
          ) : (
            <>
              {answers(data)}
              <Achievements result={data} instant={instant} />
              {nextStep}
            </>
          )}
        </main>
      )}
    </div>
  )
}
