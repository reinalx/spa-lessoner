import { http, HttpResponse } from 'msw'
import type { components } from '@/shared/api/schema'
import type { MetricsSummary } from '../api/metricsApi'
import { days } from '../model/periods'

type Problem = components['schemas']['Problem']
type DateRange = components['schemas']['DateRange']
type OnRequest = (query: URLSearchParams) => void

const SUMMARY_URL = '/api/metrics/summary'

function dateRange(from: string, to: string): DateRange {
  return { from, to, days: days({ from, to }) }
}

export function metricsSummary(overrides: Partial<MetricsSummary> = {}): MetricsSummary {
  return {
    period: dateRange('2026-12-01', '2026-12-10'),
    comparisonPeriod: dateRange('2026-11-01', '2026-11-10'),
    sameLength: true,
    current: {
      errors: 14,
      improvements: 6,
      classes: 4,
      errorsPerClass: 3.5,
      errorsPerImprovement: 2.3,
    },
    previous: {
      errors: 20,
      improvements: 3,
      classes: 4,
      errorsPerClass: 5,
      errorsPerImprovement: 6.7,
    },
    changes: {
      errorsPerClass: { difference: -1.5, trend: 'BETTER' },
      errorsPerImprovement: { difference: -4.4, trend: 'BETTER' },
      errors: { difference: -6, trend: 'BETTER' },
      improvements: { difference: 3, trend: null },
      classes: { difference: 0, trend: null },
    },
    ...overrides,
  }
}

export const NO_COMPARISON = { previous: null, changes: null } satisfies Partial<MetricsSummary>

export const NO_CLASSES = {
  current: {
    errors: 2,
    improvements: 1,
    classes: 0,
    errorsPerClass: null,
    errorsPerImprovement: 2,
  },
  changes: {
    errorsPerClass: null,
    errorsPerImprovement: { difference: -4.7, trend: 'BETTER' },
    errors: { difference: -18, trend: 'BETTER' },
    improvements: { difference: -2, trend: null },
    classes: { difference: -4, trend: null },
  },
} satisfies Partial<MetricsSummary>

export const NOTHING_RECORDED = {
  current: {
    errors: 0,
    improvements: 0,
    classes: 0,
    errorsPerClass: null,
    errorsPerImprovement: null,
  },
  ...NO_COMPARISON,
} satisfies Partial<MetricsSummary>

export const DIFFERENT_LENGTH = {
  sameLength: false,
  changes: {
    errorsPerClass: { difference: -1.5, trend: 'BETTER' },
    errorsPerImprovement: { difference: -4.4, trend: 'BETTER' },
    errors: { difference: -6, trend: null },
    improvements: { difference: 3, trend: null },
    classes: { difference: 0, trend: null },
  },
} satisfies Partial<MetricsSummary>

function requestedRange(query: URLSearchParams, from: string, to: string): DateRange {
  return dateRange(query.get(from) ?? '', query.get(to) ?? '')
}

export const metricsHandlers = {
  summary: (overrides: Partial<MetricsSummary> = {}, onRequest?: OnRequest) =>
    http.get(SUMMARY_URL, ({ request }) => {
      const query = new URL(request.url).searchParams
      onRequest?.(query)
      return HttpResponse.json(
        metricsSummary({
          period: requestedRange(query, 'from', 'to'),
          comparisonPeriod: requestedRange(query, 'compareFrom', 'compareTo'),
          ...overrides,
        }),
      )
    }),

  serverError: () =>
    http.get(SUMMARY_URL, () => {
      const body: Problem = {
        type: 'about:blank',
        title: 'Error',
        status: 500,
        code: 'INTERNAL_ERROR',
      }
      return HttpResponse.json(body, {
        status: 500,
        headers: { 'Content-Type': 'application/problem+json' },
      })
    }),
}
