import { describe, expect, it } from 'vitest'
import type { PracticeAnswerRequest, PracticeAnswerResult } from '../api/practiceTestsApi'
import { practiceQuestion, practiceTest } from '../testing/practiceTestHandlers'
import { initialSession, practiceSessionReducer, type PracticeSession } from './practiceSession'
import {
  elapsedSince,
  MAX_ELAPSED_MS,
  optionLabel,
  questionTitle,
  successTitle,
} from './questionView'

const request: PracticeAnswerRequest = { step: 'WRITE', response: ['goed'], elapsedMs: 10 }

function result(outcome: PracticeAnswerResult['outcome']): PracticeAnswerResult {
  return { questionId: 'q', outcome, response: ['goed'], correction: null, test: practiceTest() }
}

const fresh = () => initialSession(practiceQuestion('write').question)

function run(
  session: PracticeSession,
  ...events: Parameters<typeof practiceSessionReducer>[1][]
): PracticeSession {
  return events.reduce(practiceSessionReducer, session)
}

describe('practice session', () => {
  it('fills two gaps in order', () => {
    const session = run(fresh(), { type: 'gapFilled', value: 'a' }, { type: 'typed', value: 'b' })

    expect(session.values).toEqual(['a', 'b'])
    expect(session.gap).toBe(1)
  })

  it('keeps what was written and the request when saving fails', () => {
    const session = run(
      fresh(),
      { type: 'typed', value: 'goed' },
      { type: 'sent', request },
      { type: 'failed' },
    )

    expect(session).toMatchObject({ values: ['goed'], request, failed: true })
  })

  it('goes from a failed writing to the hint and to the correction', () => {
    const failed = run(fresh(), { type: 'resolved', result: result('RETRY') })
    expect(failed).toMatchObject({ stage: 'retry', request: null, values: [] })

    const hinted = run(failed, { type: 'hintRequested' })
    expect(hinted.stage).toBe('hint')

    const corrected = run(hinted, { type: 'resolved', result: result('CORRECT_WITH_HINT') })
    expect(corrected.result?.outcome).toBe('CORRECT_WITH_HINT')
  })

  it('starts on the failed state of a question already failed, and starts over on reset', () => {
    const { question } = practiceQuestion('write', 1, {
      state: 'WRITE_FAILED',
      writtenAttempt: ['goed'],
    })

    expect(initialSession(question).stage).toBe('retry')
    expect(run(initialSession(question), { type: 'reset' }).stage).toBe('answering')
  })
})

describe('question view', () => {
  it('names each kind of question', () => {
    const titleOf = (kind: Parameters<typeof practiceQuestion>[0], hint = false) =>
      questionTitle(practiceQuestion(kind).question, hint)

    expect(titleOf('choose')).toBe('¿Cuál es correcta?')
    expect(
      questionTitle(practiceQuestion('choose', 1, { entryType: 'IMPROVEMENT' }).question, false),
    ).toBe('¿Cuál suena más natural?')
    expect(titleOf('options')).toBe('Completa la frase')
    expect(titleOf('write')).toBe('Escribe lo que falta')
    expect(titleOf('write', true)).toBe('Elige lo que va en el hueco')
  })

  it('labels the empty option and rotates the success title', () => {
    expect(optionLabel('')).toBe('(nada)')
    expect([3, 4, 5].map(successTitle)).toEqual(['¡Bien!', '¡Eso es!', '¡Perfecto!'])
  })

  it('caps the elapsed time at the maximum of the contract', () => {
    expect(elapsedSince(0, 5_000_000)).toBe(MAX_ELAPSED_MS)
    expect(elapsedSince(100, 350.4)).toBe(250)
  })
})
