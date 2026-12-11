import type { MetricsSummary } from '../api/metricsApi'

export type Tone = 'better' | 'worse' | 'neutral'

type Arrow = '↓' | '↑' | '='

export interface Verdict {
  tone: Tone | 'new'
  arrow?: Arrow
  label: string
}

export interface AverageBar {
  previousLabel: string
  currentLabel: string
  previousPosition: number
  currentPosition: number
}

export type TotalKey = 'errors' | 'improvements' | 'classes'

export interface Total {
  key: TotalKey
  name: string
  value: number
  previous: string
  change: { tone: Tone; label: string } | null
}

export interface SummaryView {
  isEmpty: boolean
  average: {
    value: string | null
    verdict: Verdict | null
    sentence: string
    bar: AverageBar | null
  }
  ratio: {
    value: string
    previous: string | null
    verdict: Verdict | null
    errorShare: number
    errorsLabel: string
    improvementsLabel: string
  }
  totals: Total[]
}

type Change = NonNullable<MetricsSummary['changes']>['errors']
type Trend = NonNullable<Change['trend']>

const TONES: Record<Trend, Tone> = { BETTER: 'better', WORSE: 'worse', SAME: 'neutral' }
const JUDGEMENTS = {
  verdict: { BETTER: 'A mejor', WORSE: 'A repasar', SAME: 'Igual' },
  total: { BETTER: 'mejor', WORSE: 'a repasar' },
} as const
const TOTAL_NAMES: Record<TotalKey, string> = {
  errors: 'Errores',
  improvements: 'Mejoras',
  classes: 'Clases',
}
const BAR_HEADROOM = 1.15
const MIN_BAR_POSITION = 4

export const decimal = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

function arrowOf(difference: number): Arrow {
  if (difference === 0) return '='
  return difference < 0 ? '↓' : '↑'
}

function neutralWord(difference: number): string {
  if (difference === 0) return 'igual'
  return difference < 0 ? 'menos' : 'más'
}

function verdictOf(change: Change | null | undefined): Verdict | null {
  if (!change) return null
  const { difference, trend } = change
  const word = neutralWord(difference)
  return {
    tone: trend ? TONES[trend] : 'neutral',
    arrow: arrowOf(difference),
    label: trend ? JUDGEMENTS.verdict[trend] : word.charAt(0).toUpperCase() + word.slice(1),
  }
}

function totalChange({ difference, trend }: Change): NonNullable<Total['change']> {
  const tone = trend ? TONES[trend] : 'neutral'
  if (difference === 0) return { tone, label: '= igual' }
  const word = trend && trend !== 'SAME' ? JUDGEMENTS.total[trend] : neutralWord(difference)
  return { tone, label: `${arrowOf(difference)} ${String(Math.abs(difference))} · ${word}` }
}

function averageSentence(summary: MetricsSummary, comparisonLabel: string): string {
  if (summary.current.errorsPerClass === null) {
    return 'Aún no has terminado ninguna clase en este periodo.'
  }
  const change = summary.changes?.errorsPerClass
  if (!change) return `Sin datos de ${comparisonLabel} para comparar.`
  if (change.difference === 0) return `Igual que en ${comparisonLabel}.`
  const amount = decimal.format(Math.abs(change.difference))
  return `${amount} ${neutralWord(change.difference)} por clase que en ${comparisonLabel}.`
}

function averageBar({ current, previous }: MetricsSummary): AverageBar | null {
  const now = current.errorsPerClass
  const before = previous?.errorsPerClass
  if (now === null || before === null || before === undefined) return null

  const top = Math.max(now, before) * BAR_HEADROOM || 1
  const position = (value: number) => Math.max(MIN_BAR_POSITION, (value / top) * 100)
  return {
    previousLabel: decimal.format(before),
    currentLabel: decimal.format(now),
    previousPosition: position(before),
    currentPosition: position(now),
  }
}

function totalsOf({ current, previous, changes }: MetricsSummary): Total[] {
  return (['errors', 'improvements', 'classes'] as const).map((key) => ({
    key,
    name: TOTAL_NAMES[key],
    value: current[key],
    previous: previous ? `antes ${String(previous[key])}` : 'sin comparar',
    change: changes ? totalChange(changes[key]) : null,
  }))
}

function counted(amount: number, one: string, many: string): string {
  return `${String(amount)} ${amount === 1 ? one : many}`
}

export function summaryView(summary: MetricsSummary, comparisonLabel: string): SummaryView {
  const { current, previous, changes } = summary
  const { errors, improvements, classes, errorsPerClass, errorsPerImprovement } = current
  const ratioBefore = previous?.errorsPerImprovement

  return {
    isEmpty: errors + improvements + classes === 0,
    average: {
      value: errorsPerClass === null ? null : decimal.format(errorsPerClass),
      verdict: verdictOf(changes?.errorsPerClass),
      sentence: averageSentence(summary, comparisonLabel),
      bar: averageBar(summary),
    },
    ratio: {
      value: errorsPerImprovement === null ? '—' : decimal.format(errorsPerImprovement),
      previous:
        ratioBefore === null || ratioBefore === undefined ? null : decimal.format(ratioBefore),
      verdict: verdictOf(changes?.errorsPerImprovement),
      errorShare: errors / Math.max(1, errors + improvements),
      errorsLabel: counted(errors, 'error', 'errores'),
      improvementsLabel: counted(improvements, 'mejora', 'mejoras'),
    },
    totals: totalsOf(summary),
  }
}
