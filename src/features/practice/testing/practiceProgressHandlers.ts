import { http, HttpResponse } from 'msw'
import type { components } from '@/shared/api/schema'
import type {
  EntryReview,
  PastTest,
  PracticeEntry,
  PracticeEntryFilter,
  PracticeProgress,
} from '../api/practiceProgressApi'

type Problem = components['schemas']['Problem']
type OnRequest = (query: URLSearchParams) => void

const PROGRESS_URL = '/api/practice/progress'
const TESTS_URL = '/api/practice/tests'
const ENTRIES_URL = '/api/practice/entries'

export function pastTest(overrides: Partial<PastTest> = {}): PastTest {
  return {
    id: crypto.randomUUID(),
    status: 'COMPLETED',
    finishedAt: '2026-12-16T10:00:00Z',
    questions: 20,
    answered: 20,
    scorePercentage: 85,
    elapsedMs: 360_000,
    ...overrides,
  }
}

export function entryReview(overrides: Partial<EntryReview> = {}): EntryReview {
  return {
    level: 1,
    mastered: false,
    dueAt: '2026-12-23T00:00:00Z',
    masteredAt: null,
    correctAnswers: 1,
    wrongAnswers: 3,
    ...overrides,
  }
}

export function practiceEntry(
  overrides: Partial<PracticeEntry> = {},
  review: Partial<EntryReview> = {},
): PracticeEntry {
  return {
    entryId: crypto.randomUUID(),
    sentence: 'I am 30 years old.',
    changes: [{ start: 2, end: 4 }],
    review: entryReview(review),
    ...overrides,
  }
}

export function practiceProgress(overrides: Partial<PracticeProgress> = {}): PracticeProgress {
  return {
    newEntries: 0,
    levels: [1, 2, 3, 4, 5].map((level) => ({ level, entries: 0 })),
    masteredEntries: 0,
    results: null,
    strugglingEntries: 0,
    topStruggling: [],
    finishedTests: 0,
    lastTests: [],
    ...overrides,
  }
}

function problem() {
  const body: Problem = { type: 'about:blank', title: 'Error', status: 500, code: 'INTERNAL_ERROR' }
  return HttpResponse.json(body, {
    status: 500,
    headers: { 'Content-Type': 'application/problem+json' },
  })
}

function pageOf<T>(items: readonly T[], query: URLSearchParams) {
  const page = Number(query.get('page') ?? 0)
  const size = Number(query.get('size') ?? 20)
  return {
    items: items.slice(page * size, (page + 1) * size),
    page,
    size,
    totalElements: items.length,
    totalPages: Math.ceil(items.length / size),
  }
}

// The API counts each month over the whole history, not over the page.
function monthsOf(tests: readonly PastTest[]) {
  const counts = new Map<string, number>()
  for (const { finishedAt } of tests) {
    const month = finishedAt.slice(0, 7)
    counts.set(month, (counts.get(month) ?? 0) + 1)
  }
  return [...counts].map(([month, testCount]) => ({ month, testCount }))
}

export const practiceProgressHandlers = {
  progress: (overrides: Partial<PracticeProgress> = {}) =>
    http.get(PROGRESS_URL, () => HttpResponse.json(practiceProgress(overrides))),

  progressError: () => http.get(PROGRESS_URL, problem),

  tests: (tests: readonly PastTest[], onRequest?: OnRequest) =>
    http.get(TESTS_URL, ({ request }) => {
      const query = new URL(request.url).searchParams
      onRequest?.(query)
      return HttpResponse.json({
        ...pageOf(tests, query),
        months: monthsOf(tests),
        abandonedTests: tests.filter(({ status }) => status === 'ABANDONED').length,
      })
    }),

  testsError: () => http.get(TESTS_URL, problem),

  entries: (filter: PracticeEntryFilter, entries: readonly PracticeEntry[]) =>
    http.get(ENTRIES_URL, ({ request }) => {
      const query = new URL(request.url).searchParams
      if (query.get('filter') !== filter) return undefined
      return HttpResponse.json(pageOf(entries, query))
    }),

  entriesError: () => http.get(ENTRIES_URL, problem),
}
