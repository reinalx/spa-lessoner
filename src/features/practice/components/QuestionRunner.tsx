import { useEffect, useReducer, useRef, useState } from 'react'
import { ApiError } from '@/shared/api/ApiError'
import { cx } from '@/shared/ui'
import { usedKeyboard } from '../model/lastInput'
import type { PracticeAnswerRequest, PracticeQuestion, PracticeTest } from '../api/practiceTestsApi'
import { useAnswerPracticeQuestion } from '../hooks/practiceTestHooks'
import { usePracticeShortcuts } from '../hooks/usePracticeShortcuts'
import {
  initialSession,
  practiceSessionReducer,
  type PracticeSession,
} from '../model/practiceSession'
import { elapsedSince, questionTitle, successTitle } from '../model/questionView'
import { CorrectPanel, RetryPanel, WrongPanel } from './AnswerFeedbackPanel'
import { ChooseCorrectQuestion } from './ChooseCorrectQuestion'
import { ExitPracticeSheet } from './ExitPracticeSheet'
import { GapOptions } from './GapOptions'
import { GapSentence, type Gap } from './GapSentence'
import { GapWriteForm } from './GapWriteForm'
import { PracticeTestHeader } from './PracticeTestHeader'
import { QuestionHeading } from './QuestionHeading'
import { UnsavedAnswerAlert } from './UnsavedAnswerAlert'
import styles from './QuestionRunner.module.css'

export const ADVANCE_MS = 1000

interface QuestionRunnerProps {
  test: PracticeTest
  question: PracticeQuestion
  desktop: boolean
  onHold: (question: PracticeQuestion | null) => void
  onReload: () => void
  onFinished: () => void
  onLater: () => void
  onAbandon: (onFailure: () => void) => void
}

function normalized(value: string | undefined): string {
  return (value ?? '').trim().toLowerCase()
}

function gapsOnScreen(question: PracticeQuestion, session: PracticeSession): Gap[] {
  const { result, stage, values, gap } = session
  const written = question.writtenAttempt ?? []

  // An empty string is a choice, «(nada)», but in the text field it means nothing typed yet.
  const choosing = stage === 'hint' || question.exercise.mode === 'CHOICE'

  return question.exercise.gaps.map((_, index): Gap => {
    if (result) {
      const value = result.response[index] ?? written[index] ?? ''
      const right =
        result.outcome !== 'WRONG' ||
        normalized(value) === normalized(result.correction?.answer[index])
      return { state: right ? 'right' : 'wrong', value }
    }
    const value = values[index]
    if (value !== undefined && (choosing || value !== '')) {
      return { state: index < gap ? 'kept' : 'filled', value }
    }
    if (stage === 'retry') return { state: 'wrong', value: written[index] ?? '' }
    if (stage === 'hint') return { state: 'struck', value: written[index] ?? '' }
    return { state: index === gap ? 'active' : 'empty', value: '' }
  })
}

export function QuestionRunner({
  test,
  question,
  desktop,
  onHold,
  onReload,
  onFinished,
  onLater,
  onAbandon,
}: QuestionRunnerProps) {
  const [session, dispatch] = useReducer(practiceSessionReducer, question, initialSession)
  const answer = useAnswerPracticeQuestion(test.id)
  const [exiting, setExiting] = useState(false)
  const byKeyboard = () => desktop && usedKeyboard()
  const [enteredByKeyboard] = useState(byKeyboard)
  const [answeredByKeyboard, setAnsweredByKeyboard] = useState(false)
  const [exitByKeyboard, setExitByKeyboard] = useState(false)
  // Kept apart so that asking for the solution with the mouse does not replay the panel.
  const [failedByKeyboard, setFailedByKeyboard] = useState(false)
  const shownAt = useRef(0)

  const { exercise } = question
  const { stage, values, gap, request, failed, result } = session
  const hint = stage === 'hint'
  const choose = exercise.kind === 'CHOOSE_CORRECT'
  const writing = !choose && exercise.mode === 'WRITE' && stage === 'answering'
  const choosingOption = !choose && (hint || exercise.mode === 'CHOICE')
  const options = choosingOption ? (exercise.gaps[gap]?.options ?? []) : []
  const lastGap = gap >= exercise.gaps.length - 1
  const locked = request !== null
  const correct = result !== null && result.outcome !== 'WRONG'
  const correction = result?.correction

  // The server adds up the time of each step, so the clock starts again with every one.
  useEffect(() => {
    shownAt.current = performance.now()
  }, [stage])

  const advance = () => {
    onHold(null)
  }

  const askToExit = () => {
    if (test.status !== 'IN_PROGRESS') {
      onFinished()
      return
    }
    setExitByKeyboard(byKeyboard())
    setExiting(true)
  }

  const send = (next: PracticeAnswerRequest) => {
    setAnsweredByKeyboard(byKeyboard())
    if (next.step === 'WRITE') setFailedByKeyboard(byKeyboard())
    dispatch({ type: 'sent', request: next })
    onHold(question)
    answer.mutate(
      { questionId: question.id, request: next },
      {
        onSuccess: (resolved) => {
          dispatch({ type: 'resolved', result: resolved })
          if (resolved.outcome === 'RETRY') onHold(null)
        },
        onError: (error) => {
          const code = error instanceof ApiError ? error.code : undefined
          if (code === 'PRACTICE_TEST_FINISHED') {
            onFinished()
          } else if (code === 'PRACTICE_QUESTION_UNAVAILABLE') {
            dispatch({ type: 'reset' })
            onHold(null)
            onReload()
          } else {
            dispatch({ type: 'failed' })
          }
        },
      },
    )
  }

  const answerWith = (step: PracticeAnswerRequest['step'], response: string[]) => {
    if (locked) return
    send({ step, response, elapsedMs: elapsedSince(shownAt.current, performance.now()) })
  }

  const retry = () => {
    if (request) send(request)
  }

  const step = hint ? 'HINT' : 'CHOOSE'

  const pick = (option: string) => {
    if (locked) return
    if (lastGap) {
      dispatch({ type: 'typed', value: option })
      answerWith(step, [...values.slice(0, gap), option])
    } else {
      dispatch({ type: 'gapFilled', value: option })
    }
  }

  const pickAt = (index: number) => {
    if (result) return
    const sentence = choose ? exercise.sentences[index] : undefined
    const option = options[index]
    if (sentence !== undefined) answerWith('CHOOSE', [sentence])
    else if (option !== undefined) pick(option)
  }

  useEffect(() => {
    if (!correct || exiting) return
    const timer = setTimeout(advance, ADVANCE_MS)
    return () => {
      clearTimeout(timer)
    }
    // Restarting the countdown on every render would never let it end.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [correct, exiting])

  usePracticeShortcuts({
    enabled: !exiting,
    onPick: pickAt,
    onEnter: () => {
      if (!result) return false
      advance()
      return true
    },
    onExit: askToExit,
  })

  const title = questionTitle(question, hint)
  const chosen = result?.response[0] ?? request?.response[0]
  const alert = failed ? <UnsavedAnswerAlert onRetry={retry} /> : null

  const choices = choose ? exercise.sentences.length : options.length
  const choiceShortcut = choices === 2 ? '1 y 2' : '1, 2 y 3'
  let shortcuts = 'Esc para salir'
  if (result) shortcuts = `Intro para seguir · ${shortcuts}`
  else if (writing) shortcuts = `Intro para comprobar · ${shortcuts}`
  else if (stage !== 'retry') shortcuts = `${choiceShortcut} para elegir · ${shortcuts}`

  return (
    <div
      className={styles.runner}
      onClick={(event) => {
        // Touching anywhere skips the countdown, except on the way out and its sheet.
        const leaving = (event.target as Element).closest('[aria-haspopup="dialog"], dialog')
        if (correct && !leaving) advance()
      }}
    >
      <PracticeTestHeader
        number={question.number}
        answered={test.answered}
        questions={test.questions}
        desktop={desktop}
        shortcuts={shortcuts}
        onExit={askToExit}
      />

      <main
        className={cx(
          styles.question,
          exercise.mode === 'WRITE' && styles.written,
          writing && styles.typing,
        )}
      >
        <div className={cx(styles.content, enteredByKeyboard && styles.instant)}>
          <QuestionHeading
            entryType={question.entryType}
            title={title}
            hint={hint}
            compact={!desktop && exercise.mode === 'WRITE'}
          />

          {!result && choose && alert}

          {choose ? (
            <ChooseCorrectQuestion
              label={title}
              sentences={exercise.sentences}
              chosen={chosen}
              correct={correction?.sentence}
              numbered={desktop}
              onChoose={(sentence) => {
                answerWith('CHOOSE', [sentence])
              }}
            />
          ) : (
            <GapSentence
              parts={exercise.parts}
              gaps={gapsOnScreen(question, session)}
              compact={exercise.mode === 'WRITE'}
            />
          )}

          {!result && gap > 0 && (
            <span className={styles.gapCount}>
              Hueco {gap + 1} de {exercise.gaps.length}
            </span>
          )}
          {hint && !result && (
            <span className={styles.hintNote}>
              Si aciertas con pista, la entrada se queda en su nivel.
            </span>
          )}

          {!result && choosingOption && (
            <div className={styles.options}>
              {alert}
              <GapOptions options={options} numbered={desktop} onPick={pick} />
            </div>
          )}
        </div>

        {writing && (
          <GapWriteForm
            value={values[gap] ?? ''}
            gap={gap}
            lastGap={lastGap}
            locked={locked}
            desktop={desktop}
            alert={alert}
            onChange={(value) => {
              dispatch({ type: 'typed', value })
            }}
            onNext={() => {
              dispatch({ type: 'gapFilled', value: values[gap] ?? '' })
            }}
            onSubmit={() => {
              if (failed) retry()
              else answerWith('WRITE', values)
            }}
          />
        )}

        {!result && stage === 'retry' && (
          <RetryPanel
            alert={alert}
            instant={failedByKeyboard}
            onSolution={() => {
              answerWith('SOLUTION', [])
            }}
            onHint={() => {
              if (!locked || failed) dispatch({ type: 'hintRequested' })
            }}
          />
        )}

        {correct && correction && (
          <CorrectPanel
            title={successTitle(question.number)}
            correction={correction}
            instant={answeredByKeyboard}
          />
        )}
        {result && !correct && correction && (
          <WrongPanel
            solution={request?.step === 'SOLUTION'}
            correction={correction}
            desktop={desktop}
            instant={answeredByKeyboard}
            onNext={advance}
          />
        )}
      </main>

      <ExitPracticeSheet
        open={exiting}
        instant={exitByKeyboard}
        answered={test.answered}
        questions={test.questions}
        onContinue={() => {
          setExiting(false)
        }}
        onLater={onLater}
        onAbandon={() => {
          // The sheet is modal and would hide the warning.
          onAbandon(() => {
            setExiting(false)
          })
        }}
      />
    </div>
  )
}
