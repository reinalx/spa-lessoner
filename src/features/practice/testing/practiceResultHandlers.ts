import { http, HttpResponse } from 'msw'
import type { components } from '@/shared/api/schema'
import type { PracticeAnswer, PracticeResult } from '../api/practiceTestsApi'
import { TEST_ID } from './practiceTestHandlers'

type Problem = components['schemas']['Problem']
type Grade = PracticeAnswer['grade']

const RESULT_URL = '/api/practice/tests/:id/result'

export function practiceAnswer(
  number: number,
  overrides: Partial<PracticeAnswer> = {},
): PracticeAnswer {
  return {
    questionId: `question-${number.toString()}`,
    entryId: `entry-${number.toString()}`,
    entryType: 'ERROR',
    grade: 'CORRECT',
    response: ['went'],
    sentence: 'Yesterday I went to the supermarket.',
    changes: [{ start: 12, end: 16 }],
    mastered: false,
    restarted: false,
    ...overrides,
  }
}

interface ResultOptions extends Partial<PracticeResult> {
  right?: number
  hinted?: number
  failed?: number
}

// The counts, the score and the answers that go with them, as the API adds them up.
export function practiceResult({
  right = 15,
  hinted = 2,
  failed = 3,
  ...overrides
}: ResultOptions = {}): PracticeResult {
  const grades: Grade[] = [
    ...Array<Grade>(failed).fill('WRONG'),
    ...Array<Grade>(hinted).fill('CORRECT_WITH_HINT'),
    ...Array<Grade>(right).fill('CORRECT'),
  ]
  const answered = grades.length
  const status = overrides.status ?? 'COMPLETED'
  return {
    id: TEST_ID,
    status,
    finishedAt: new Date().toISOString(),
    questions: answered,
    answered,
    correct: right,
    correctWithHint: hinted,
    wrong: failed,
    scorePercentage: Math.round(((right + hinted) / answered) * 100),
    perfect: status === 'COMPLETED' && right === answered,
    elapsedMs: 360_000,
    answers: grades.map((grade, index) => practiceAnswer(index + 1, { grade })),
    ...overrides,
  }
}

function problem(status: number, code: string) {
  const body: Problem = { type: 'about:blank', title: 'Error', status, code }
  return HttpResponse.json(body, {
    status,
    headers: { 'Content-Type': 'application/problem+json' },
  })
}

export const practiceResultHandlers = {
  result: (result: PracticeResult, onRequest?: () => void) =>
    http.get(RESULT_URL, () => {
      onRequest?.()
      return HttpResponse.json(result)
    }),
  resultProblem: (status: number, code: string, options?: { once: boolean }) =>
    http.get(RESULT_URL, () => problem(status, code), options),
}
