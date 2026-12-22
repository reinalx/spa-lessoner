import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { ApiError } from '@/shared/api/ApiError'
import { DESKTOP_QUERY, LoadFailure, useMediaQuery, useToast } from '@/shared/ui'
import type { PracticeQuestion, PracticeTest } from '../api/practiceTestsApi'
import { PreparingPractice } from '../components/PreparingPractice'
import { QuestionRunner } from '../components/QuestionRunner'
import { useAbandonPracticeTest, usePracticeTest } from '../hooks/practiceTestHooks'
import { justFinished } from '../model/resultHistory'
import { PRACTICE_PATH, practiceTestResultPath } from '../paths'
import styles from './PracticeTestPage.module.css'

export function PracticeTestPage() {
  const { testId = '' } = useParams()
  const { data: test, error, refetch } = usePracticeTest(testId)

  if (error instanceof ApiError && error.status === 404) {
    return <Navigate to={PRACTICE_PATH} replace />
  }

  return (
    <div className={styles.screen}>
      {test && <RunningTest key={test.id} test={test} onReload={() => void refetch()} />}
      {!test && error && (
        <LoadFailure
          variant="block"
          message="No se ha podido cargar el repaso"
          onRetry={() => void refetch()}
        />
      )}
      {!test && !error && <PreparingPractice />}
    </div>
  )
}

function RunningTest({ test, onReload }: { test: PracticeTest; onReload: () => void }) {
  const navigate = useNavigate()
  const toast = useToast()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const abandon = useAbandonPracticeTest(test.id)
  // The question being corrected stays on screen although the test has already moved on.
  const [held, setHeld] = useState<PracticeQuestion | null>(null)
  const [answeredHere, setAnsweredHere] = useState(false)
  const question = held ?? (test.status === 'IN_PROGRESS' ? test.currentQuestion : null)
  // Only the answer that completes the review is celebrated on its result.
  const resultState = answeredHere && test.status === 'COMPLETED' ? justFinished : null
  const toResult = () =>
    void navigate(practiceTestResultPath(test.id), { replace: true, state: resultState })

  if (!question) {
    const nothingAnswered = test.status === 'ABANDONED' && test.answered === 0
    return nothingAnswered ? (
      <Navigate to={PRACTICE_PATH} replace />
    ) : (
      <Navigate to={practiceTestResultPath(test.id)} replace state={resultState} />
    )
  }

  return (
    <QuestionRunner
      key={question.id}
      test={test}
      question={question}
      desktop={desktop}
      onHold={(next) => {
        if (next) setAnsweredHere(true)
        setHeld(next)
      }}
      onReload={onReload}
      onFinished={toResult}
      onLater={() => void navigate(PRACTICE_PATH)}
      onAbandon={(onFailure) => {
        abandon.mutate(undefined, {
          onSuccess: (abandoned) => {
            if (abandoned.answered === 0) void navigate(PRACTICE_PATH, { replace: true })
            else toResult()
          },
          onError: (error) => {
            if (error instanceof ApiError && error.code === 'PRACTICE_TEST_FINISHED') {
              toResult()
              return
            }
            onFailure()
            toast.show({ message: 'No se ha podido abandonar el repaso', tone: 'error' })
          },
        })
      }}
    />
  )
}
