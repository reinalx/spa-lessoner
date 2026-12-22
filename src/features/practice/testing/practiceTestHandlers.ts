import { http, HttpResponse } from 'msw'
import type { components } from '@/shared/api/schema'
import type { PracticeAnswerRequest, PracticeQuestion, PracticeTest } from '../api/practiceTestsApi'

type Problem = components['schemas']['Problem']

export const TEST_ID = '5b1f2e0e-7f6a-4a43-9a53-3f3a9f0f4a11'

export interface FakeQuestion {
  question: PracticeQuestion
  sentence: string
  answer: string[]
  hintOptions: string[]
  explanation: string | null
}

type Kind = 'choose' | 'options' | 'twoGaps' | 'write'

const EXERCISES: Record<
  Kind,
  Pick<FakeQuestion, 'sentence' | 'answer' | 'hintOptions'> & {
    exercise: PracticeQuestion['exercise']
  }
> = {
  choose: {
    sentence: 'She explained the problem to me.',
    answer: ['She explained the problem to me.'],
    hintOptions: [],
    exercise: {
      kind: 'CHOOSE_CORRECT',
      sentences: ['She explained me the problem.', 'She explained the problem to me.'],
      mode: null,
      parts: [],
      gaps: [],
    },
  },
  options: {
    sentence: 'Yesterday I went to the supermarket.',
    answer: ['went'],
    hintOptions: [],
    exercise: {
      kind: 'FILL_GAP',
      sentences: [],
      mode: 'CHOICE',
      parts: ['Yesterday I ', ' to the supermarket.'],
      gaps: [{ options: ['have went', 'went', ''] }],
    },
  },
  twoGaps: {
    sentence: 'I have been living here since 2019.',
    answer: ['have been living', 'since'],
    hintOptions: [],
    exercise: {
      kind: 'FILL_GAP',
      sentences: [],
      mode: 'CHOICE',
      parts: ['I ', ' here ', ' 2019.'],
      gaps: [{ options: ['live', 'have been living'] }, { options: ['from', 'since', 'for'] }],
    },
  },
  write: {
    sentence: 'Yesterday I went to the supermarket.',
    answer: ['went'],
    hintOptions: ['went', 'have went', 'did go'],
    exercise: {
      kind: 'FILL_GAP',
      sentences: [],
      mode: 'WRITE',
      parts: ['Yesterday I ', ' to the supermarket.'],
      gaps: [{ options: null }],
    },
  },
}

export function practiceQuestion(
  kind: Kind,
  number = 1,
  overrides: Partial<PracticeQuestion> & { explanation?: string | null } = {},
): FakeQuestion {
  const { explanation = 'Pasado simple con «yesterday».', ...question } = overrides
  const { exercise, ...solution } = EXERCISES[kind]
  return {
    ...solution,
    explanation,
    question: {
      id: `question-${number.toString()}`,
      number,
      entryType: 'ERROR',
      state: 'PENDING',
      writtenAttempt: null,
      exercise,
      ...question,
    },
  }
}

export function practiceTest(overrides: Partial<PracticeTest> = {}): PracticeTest {
  return {
    id: TEST_ID,
    status: 'IN_PROGRESS',
    startedAt: '2026-12-22T10:00:00Z',
    questions: 20,
    answered: 0,
    currentQuestion: practiceQuestion('choose').question,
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

interface FakeOptions {
  answered?: number
  questions?: number
}

// A practice test in memory, following the contract of the API.
export function fakePracticeTest(
  pending: FakeQuestion[],
  { answered = 0, questions = answered + pending.length }: FakeOptions = {},
) {
  const queue = [...pending]
  const state = { answered, questions, status: 'IN_PROGRESS' as PracticeTest['status'] }
  const calls = { starts: [] as unknown[], reads: 0, abandons: 0 }
  const answers: PracticeAnswerRequest[] = []

  const current = (): PracticeTest =>
    practiceTest({
      status: state.status,
      answered: state.answered,
      questions: state.questions,
      currentQuestion: state.status === 'IN_PROGRESS' ? (queue[0]?.question ?? null) : null,
    })

  const resolve = (request: PracticeAnswerRequest) => {
    const [fake] = queue
    if (!fake) return problem(409, 'PRACTICE_TEST_FINISHED')
    const right =
      request.step !== 'SOLUTION' && request.response.join('|') === fake.answer.join('|')

    if (request.step === 'WRITE' && !right) {
      fake.question = {
        ...fake.question,
        state: 'WRITE_FAILED',
        writtenAttempt: request.response,
        exercise: { ...fake.question.exercise, gaps: [{ options: fake.hintOptions }] },
      }
      return HttpResponse.json({
        questionId: fake.question.id,
        outcome: 'RETRY',
        response: request.response,
        correction: null,
        test: current(),
      })
    }

    queue.shift()
    state.answered += 1
    if (queue.length === 0) state.status = 'COMPLETED'
    const [answer = ''] = fake.answer
    const changed = fake.question.exercise.kind === 'CHOOSE_CORRECT' ? 'the problem to me' : answer
    const start = fake.sentence.indexOf(changed)
    const hinted = request.step === 'HINT' ? 'CORRECT_WITH_HINT' : 'CORRECT'
    return HttpResponse.json({
      questionId: fake.question.id,
      outcome: right ? hinted : 'WRONG',
      response: request.response,
      correction: {
        sentence: fake.sentence,
        changes: [{ start, end: start + changed.length }],
        answer: fake.answer,
        explanation: fake.explanation,
      },
      test: current(),
    })
  }

  const handlers = [
    http.post('/api/practice/tests', async ({ request }) => {
      calls.starts.push(await request.json())
      return HttpResponse.json(current(), { status: 201 })
    }),
    http.get('/api/practice/tests/:id', () => {
      calls.reads += 1
      return HttpResponse.json(current())
    }),
    http.post('/api/practice/tests/:id/questions/:questionId/answers', async ({ request }) => {
      const body = (await request.json()) as PracticeAnswerRequest
      answers.push(body)
      return resolve(body)
    }),
    http.post('/api/practice/tests/:id/abandon', () => {
      calls.abandons += 1
      state.status = 'ABANDONED'
      return HttpResponse.json(current())
    }),
  ]

  return { handlers, calls, answers, state, queue }
}

export const practiceTestHandlers = {
  offlineStart: () => http.post('/api/practice/tests', () => HttpResponse.error(), { once: true }),
  offlineAnswer: () =>
    http.post('/api/practice/tests/:id/questions/:questionId/answers', () => HttpResponse.error(), {
      once: true,
    }),
  answerProblem: (status: number, code: string) =>
    http.post(
      '/api/practice/tests/:id/questions/:questionId/answers',
      () => problem(status, code),
      { once: true },
    ),
  abandonProblem: (status: number, code: string) =>
    http.post('/api/practice/tests/:id/abandon', () => problem(status, code), { once: true }),
  missingTest: () =>
    http.get('/api/practice/tests/:id', () => problem(404, 'PRACTICE_TEST_NOT_FOUND')),
}
