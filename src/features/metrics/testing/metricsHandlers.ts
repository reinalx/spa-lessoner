import { http, HttpResponse } from 'msw'
import { tagNamed } from '@/features/tags'
import type { components } from '@/shared/api/schema'
import type {
  ErrorsByTag,
  EvolutionPeriod,
  MetricsEvolution,
  MetricsSummary,
  TagErrors,
  TagTrend,
} from '../api/metricsApi'
import { days } from '../model/periods'

type Problem = components['schemas']['Problem']
type DateRange = components['schemas']['DateRange']
type OnRequest = (query: URLSearchParams) => void

const SUMMARY_URL = '/api/metrics/summary'
const EVOLUTION_URL = '/api/metrics/evolution'
const ERRORS_BY_TAG_URL = '/api/metrics/errors-by-tag'
const TODAY = '2026-12-10'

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

function oneDecimal(value: number): number {
  return Math.round(value * 10) / 10
}

type Counts = [errors: number, improvements: number, classes: number]

export function evolutionPeriods(
  ranges: readonly [from: string, to: string][],
  counts: readonly Counts[],
  recentSize: number,
): EvolutionPeriod[] {
  let compared: EvolutionPeriod | undefined

  return ranges.map(([from, to], index) => {
    const [errors, improvements, classes] = counts[index] ?? [0, 0, 0]
    const errorsPerClass = classes === 0 ? null : oneDecimal(errors / classes)
    const fromEnd = ranges.length - 1 - index
    const block = fromEnd < recentSize ? 'RECENT' : fromEnd < 2 * recentSize ? 'PREVIOUS' : null
    const before = compared?.metrics.errorsPerClass
    let comparison: EvolutionPeriod['comparison'] = null
    if (errorsPerClass !== null && compared && before !== null && before !== undefined) {
      const difference = oneDecimal(errorsPerClass - before)
      const same = Math.abs(difference) < before * 0.1
      comparison = {
        period: compared.period,
        errorsPerClass: before,
        difference,
        trend: same ? 'SAME' : difference < 0 ? 'BETTER' : 'WORSE',
      }
    }
    const period: EvolutionPeriod = {
      period: dateRange(from, to),
      metrics: {
        errors,
        improvements,
        classes,
        errorsPerClass,
        errorsPerImprovement: improvements === 0 ? null : oneDecimal(errors / improvements),
      },
      inProgress: from <= TODAY && TODAY <= to,
      inSelection: false,
      block,
      comparison,
    }
    if (errorsPerClass !== null) compared = period
    return period
  })
}

const WEEKS: [string, string][] = [
  ['2026-09-21', '2026-09-27'],
  ['2026-09-28', '2026-10-04'],
  ['2026-10-05', '2026-10-11'],
  ['2026-10-12', '2026-10-18'],
  ['2026-10-19', '2026-10-25'],
  ['2026-10-26', '2026-11-01'],
  ['2026-11-02', '2026-11-08'],
  ['2026-11-09', '2026-11-15'],
  ['2026-11-16', '2026-11-22'],
  ['2026-11-23', '2026-11-29'],
  ['2026-11-30', '2026-12-06'],
  ['2026-12-07', '2026-12-13'],
]

const MONTHS: [string, string][] = [
  ['2026-04-01', '2026-04-30'],
  ['2026-05-01', '2026-05-31'],
  ['2026-06-01', '2026-06-30'],
  ['2026-07-01', '2026-07-31'],
  ['2026-08-01', '2026-08-31'],
  ['2026-09-01', '2026-09-30'],
  ['2026-10-01', '2026-10-31'],
  ['2026-11-01', '2026-11-30'],
  ['2026-12-01', '2026-12-31'],
]

function block(
  from: string,
  to: string,
  classes: number,
  errorsPerClass: number | null,
): MetricsEvolution['trend']['recent'] {
  return { period: dateRange(from, to), classes, errorsPerClass }
}

export function weeklyEvolution(overrides: Partial<MetricsEvolution> = {}): MetricsEvolution {
  return {
    granularity: 'WEEK',
    periods: evolutionPeriods(
      WEEKS,
      [
        [13, 1, 2],
        [14, 0, 2],
        [12, 2, 2],
        [0, 0, 0],
        [11, 1, 2],
        [10, 2, 2],
        [9, 1, 2],
        [10, 2, 2],
        [8, 3, 2],
        [3, 1, 1],
        [8, 2, 2],
        [6, 2, 1],
      ],
      4,
    ),
    trend: {
      recent: block('2026-11-16', '2026-12-13', 6, 4.2),
      previous: block('2026-10-19', '2026-11-15', 8, 5),
      difference: -0.8,
      trend: 'BETTER',
    },
    ...overrides,
  }
}

export function monthlyEvolution(overrides: Partial<MetricsEvolution> = {}): MetricsEvolution {
  return {
    granularity: 'MONTH',
    periods: evolutionPeriods(
      MONTHS,
      [
        [43, 3, 6],
        [54, 4, 8],
        [46, 5, 7],
        [48, 6, 8],
        [0, 0, 0],
        [44, 7, 8],
        [45, 9, 9],
        [34, 10, 8],
        [14, 6, 4],
      ],
      3,
    ),
    trend: {
      recent: block('2026-10-01', '2026-12-31', 21, 4.3),
      previous: block('2026-07-01', '2026-09-30', 16, 5.8),
      difference: -1.5,
      trend: 'BETTER',
    },
    ...overrides,
  }
}

export function shortEvolution(): MetricsEvolution {
  return {
    granularity: 'MONTH',
    periods: evolutionPeriods(
      MONTHS.slice(-2),
      [
        [20, 3, 4],
        [14, 6, 4],
      ],
      3,
    ),
    trend: {
      recent: block('2026-10-01', '2026-12-31', 8, 4.3),
      previous: block('2026-07-01', '2026-09-30', 0, null),
      difference: null,
      trend: null,
    },
  }
}

export const NO_EVOLUTION = { periods: [] } satisfies Partial<MetricsEvolution>

export function tagErrors(
  name: string | null,
  errors: number,
  previousErrors: number | null,
  trend: TagTrend | null,
): TagErrors {
  const tag = name === null ? null : { id: tagNamed(name).id, name }
  return { tag, errors, previousErrors, trend }
}

const VERBS = tagErrors('Tiempos verbales', 5, 4, 'UP')
const GRAMMAR = tagErrors('Gramática', 3, 3, 'SAME')
const PREPOSITIONS = tagErrors('Preposiciones', 3, 9, 'DOWN')
const VOCABULARY = tagErrors('Vocabulario', 2, 4, 'DOWN')
const COLLOCATIONS = tagErrors('Collocations', 0, 3, 'DOWN')

const RANKING: TagErrors[] = [
  VERBS,
  GRAMMAR,
  PREPOSITIONS,
  tagErrors('Phrasal verbs', 2, 0, 'NEW'),
  VOCABULARY,
  tagErrors('Artículos', 1, 1, 'SAME'),
  tagErrors(null, 1, 1, 'SAME'),
  tagErrors('Orden de palabras', 1, 2, 'DOWN'),
  tagErrors('False friends', 0, 1, 'DOWN'),
  COLLOCATIONS,
]

export function errorsByTag(overrides: Partial<ErrorsByTag> = {}): ErrorsByTag {
  return {
    period: dateRange('2026-12-01', '2026-12-10'),
    comparisonPeriod: dateRange('2026-11-01', '2026-11-10'),
    errors: 14,
    previousErrors: 19,
    tags: RANKING,
    mostErrors: [VERBS, GRAMMAR, PREPOSITIONS],
    mostImproved: [PREPOSITIONS, COLLOCATIONS, VOCABULARY],
    ...overrides,
  }
}

function uncompared({ tag, errors }: TagErrors): TagErrors {
  return { tag, errors, previousErrors: null, trend: null }
}

export const NO_TAG_COMPARISON = {
  previousErrors: null,
  tags: RANKING.filter(({ errors }) => errors > 0).map(uncompared),
  mostErrors: [VERBS, GRAMMAR, PREPOSITIONS].map(uncompared),
  mostImproved: [],
} satisfies Partial<ErrorsByTag>

function gone(name: string, previousErrors: number): TagErrors {
  return tagErrors(name, 0, previousErrors, 'DOWN')
}

export const NO_ERRORS_NOW = {
  errors: 0,
  tags: [gone('Preposiciones', 9), gone('Tiempos verbales', 4), gone('Vocabulario', 4)],
  mostErrors: [],
  mostImproved: [gone('Preposiciones', 9), gone('Tiempos verbales', 4), gone('Vocabulario', 4)],
} satisfies Partial<ErrorsByTag>

export const NO_ERRORS_EITHER = {
  errors: 0,
  previousErrors: 0,
  tags: [],
  mostErrors: [],
  mostImproved: [],
} satisfies Partial<ErrorsByTag>

function selected(evolution: MetricsEvolution, from: string, to: string): MetricsEvolution {
  return {
    ...evolution,
    periods: evolution.periods.map((each) => ({
      ...each,
      inSelection: each.period.from <= to && from <= each.period.to,
    })),
  }
}

function problem() {
  const body: Problem = { type: 'about:blank', title: 'Error', status: 500, code: 'INTERNAL_ERROR' }
  return HttpResponse.json(body, {
    status: 500,
    headers: { 'Content-Type': 'application/problem+json' },
  })
}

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

  serverError: () => http.get(SUMMARY_URL, problem),

  evolution: (overrides: Partial<MetricsEvolution> = {}, onRequest?: OnRequest) =>
    http.get(EVOLUTION_URL, ({ request }) => {
      const query = new URL(request.url).searchParams
      onRequest?.(query)
      const series = query.get('granularity') === 'WEEK' ? weeklyEvolution() : monthlyEvolution()
      return HttpResponse.json(
        selected({ ...series, ...overrides }, query.get('from') ?? '', query.get('to') ?? ''),
      )
    }),

  noEvolution: () => metricsHandlers.evolution(NO_EVOLUTION),

  evolutionError: () => http.get(EVOLUTION_URL, problem),

  errorsByTag: (overrides: Partial<ErrorsByTag> = {}, onRequest?: OnRequest) =>
    http.get(ERRORS_BY_TAG_URL, ({ request }) => {
      const query = new URL(request.url).searchParams
      onRequest?.(query)
      return HttpResponse.json(
        errorsByTag({
          period: requestedRange(query, 'from', 'to'),
          comparisonPeriod: requestedRange(query, 'compareFrom', 'compareTo'),
          ...overrides,
        }),
      )
    }),

  noErrorsByTag: () => metricsHandlers.errorsByTag(NO_ERRORS_EITHER),

  errorsByTagError: () => http.get(ERRORS_BY_TAG_URL, problem),
}
