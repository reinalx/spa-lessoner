import { http, HttpResponse } from 'msw'
import type { components } from '@/shared/api/schema'
import type { PracticeSummary } from '../api/practiceApi'

type Problem = components['schemas']['Problem']
type OnRequest = (query: URLSearchParams) => void

const SUMMARY_URL = '/api/practice/summary'

export function practiceSummary(overrides: Partial<PracticeSummary> = {}): PracticeSummary {
  return {
    totalEntries: 30,
    dueEntries: 18,
    newEntries: 6,
    recallEntries: 12,
    masteredEntries: 9,
    finishedClassesSinceLastPractice: 2,
    reminder: true,
    nextReview: null,
    inProgressTest: null,
    ...overrides,
  }
}

export const NORMAL = { reminder: false, finishedClassesSinceLastPractice: 0 }
export const IN_PROGRESS = {
  ...NORMAL,
  inProgressTest: { id: '5b1f2e0e-7f6a-4a43-9a53-3f3a9f0f4a11', answered: 7, questions: 20 },
}
export const UP_TO_DATE = {
  ...NORMAL,
  dueEntries: 0,
  newEntries: 0,
  recallEntries: 0,
  nextReview: { date: '2026-12-17', entries: 5 },
}
export const NO_ENTRIES = {
  ...NORMAL,
  totalEntries: 0,
  dueEntries: 0,
  newEntries: 0,
  recallEntries: 0,
  masteredEntries: 0,
}

function problem() {
  const body: Problem = { type: 'about:blank', title: 'Error', status: 500, code: 'INTERNAL_ERROR' }
  return HttpResponse.json(body, {
    status: 500,
    headers: { 'Content-Type': 'application/problem+json' },
  })
}

export const practiceHandlers = {
  summary: (overrides: Partial<PracticeSummary> = {}, onRequest?: OnRequest) =>
    http.get(SUMMARY_URL, ({ request }) => {
      onRequest?.(new URL(request.url).searchParams)
      return HttpResponse.json(practiceSummary(overrides))
    }),

  noReminder: () => practiceHandlers.summary(NORMAL),

  serverError: () => http.get(SUMMARY_URL, problem),
}
