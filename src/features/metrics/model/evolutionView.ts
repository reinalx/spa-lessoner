import type { EvolutionPeriod, MetricsEvolution, TrendBlock } from '../api/metricsApi'
import { automaticComparison, type DayRange } from './periods'
import { datedDay, rangeLabel, shortDay } from './rangeLabel'
import { decimal, type Verdict } from './summaryView'

export interface PeriodView {
  id: string
  name: string
  axisLabel: string
  detail: string
  inProgress: boolean
  inSelection: boolean
  block: TrendBlock | null
  errors: number
  improvements: number
  errorsPerClass: number | null
  isGap: boolean
  average: string
  accessibleLabel: string
  records: { label: string; range: DayRange } | null
  comparison: { verdict: Verdict; sentence: string } | null
}

export type TrendView =
  | {
      kind: 'verdict'
      title: string
      average: string
      verdict: Verdict
      change: string
      blockAverages: { previous: number; recent: number }
    }
  | { kind: 'missing'; reason: string }

export interface EvolutionView {
  granularity: MetricsEvolution['granularity']
  subtitle: string
  selectionLabel: string
  periods: PeriodView[]
  trend: TrendView
  descriptions: { average: string; bars: string }
}

type Granularity = MetricsEvolution['granularity']
type Trend = NonNullable<MetricsEvolution['trend']['trend']>

const FULL_SERIES = 12

const VERDICTS: Record<Trend, Verdict> = {
  BETTER: { tone: 'better', arrow: '↓', label: 'A mejor' },
  WORSE: { tone: 'worse', arrow: '↑', label: 'A repasar' },
  SAME: { tone: 'neutral', arrow: '=', label: 'Igual' },
}

const UNITS = {
  WEEK: {
    by: 'Por semanas',
    full: 'las últimas 12',
    fullScope: 'en las últimas 12 semanas',
    per: 'por semana',
    trend: 'Tendencia de 4 semanas',
    previous: 'las 4 anteriores',
    compares: 'La tendencia compara tus últimas 4 semanas con las 4 anteriores',
    noneBefore: 'en las 4 semanas anteriores no terminaste ninguna clase',
    noneRecently: 'en las últimas 4 semanas no has terminado ninguna clase',
  },
  MONTH: {
    by: 'Por meses',
    full: 'los últimos 12',
    fullScope: 'en los últimos 12 meses',
    per: 'por mes',
    trend: 'Tendencia de 3 meses',
    previous: 'los 3 anteriores',
    compares: 'La tendencia compara tus últimos 3 meses con los 3 anteriores',
    noneBefore: 'en los 3 meses anteriores no terminaste ninguna clase',
    noneRecently: 'en los últimos 3 meses no has terminado ninguna clase',
  },
} as const

const monthName = new Intl.DateTimeFormat('es-ES', { month: 'long', timeZone: 'UTC' })
const dayAndMonth = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})
const list = new Intl.ListFormat('es-ES')

function asDate(day: string): Date {
  return new Date(`${day}T00:00:00Z`)
}

function yearSuffix(day: string, today: string): string {
  return day.slice(0, 4) === today.slice(0, 4) ? '' : ` de ${day.slice(0, 4)}`
}

function capitalized(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function month(day: string, today: string): string {
  return `${monthName.format(asDate(day))}${yearSuffix(day, today)}`
}

function nameOf({ period, inProgress }: EvolutionPeriod, granularity: Granularity, today: string) {
  if (granularity === 'MONTH') return capitalized(month(period.from, today))
  return inProgress ? 'Esta semana' : `Semana del ${datedDay(period.from, today)}`
}

function axisLabelOf({ period, inProgress }: EvolutionPeriod, granularity: Granularity) {
  if (granularity === 'MONTH') return shortDay(period.from).replace(/^\d+ /, '')
  return inProgress ? 'Esta' : shortDay(period.from)
}

function classesText(classes: number, inProgress: boolean): string {
  if (classes === 0) return 'sin clases'
  const one = classes === 1
  const counted = `${String(classes)} ${one ? 'clase' : 'clases'}`
  if (!inProgress) return counted
  return `${counted} ${one ? 'terminada' : 'terminadas'}`
}

function recordsOf(total: number, range: DayRange): PeriodView['records'] {
  if (total === 0) return null
  const label = total === 1 ? 'Ver el registro' : `Ver los ${String(total)} registros`
  return { label, range }
}

function comparisonOf(
  { period, metrics, comparison }: EvolutionPeriod,
  granularity: Granularity,
  today: string,
): PeriodView['comparison'] {
  if (!comparison || metrics.errorsPerClass === null) return null
  const { from, to } = comparison.period
  const adjacent = to === automaticComparison(period).to
  const week = adjacent ? 'la semana anterior' : `la semana del ${datedDay(from, today)}`
  const against = granularity === 'MONTH' ? `en ${month(from, today)}` : week
  const before = decimal.format(comparison.errorsPerClass)
  const amount = decimal.format(Math.abs(comparison.difference))
  const sentence =
    comparison.trend === 'SAME'
      ? `Casi lo mismo por clase que ${against} (${before}).`
      : `${amount} ${comparison.difference < 0 ? 'menos' : 'más'} por clase que ${against} (${before}).`
  return { verdict: VERDICTS[comparison.trend], sentence }
}

function periodView(source: EvolutionPeriod, granularity: Granularity, today: string): PeriodView {
  const { period, metrics, inProgress, inSelection, block } = source
  const { errors, improvements, classes, errorsPerClass } = metrics
  const range = { from: period.from, to: inProgress ? today : period.to }
  const name = nameOf(source, granularity, today)
  const average = errorsPerClass === null ? '—' : decimal.format(errorsPerClass)

  return {
    id: period.from,
    name,
    axisLabel: axisLabelOf(source, granularity),
    detail: `${rangeLabel(range, today)} · ${classesText(classes, inProgress)}`,
    inProgress,
    inSelection,
    block,
    errors,
    improvements,
    errorsPerClass,
    isGap: errors + improvements + classes === 0,
    average,
    accessibleLabel: `${name}: ${errorsPerClass === null ? 'sin clases' : `${average} errores por clase`}`,
    records: recordsOf(errors + improvements, range),
    comparison: comparisonOf(source, granularity, today),
  }
}

function startsAt(from: string, granularity: Granularity, today: string): string {
  return granularity === 'WEEK' ? `el ${datedDay(from, today)}` : month(from, today)
}

function subtitleOf({ granularity, periods }: MetricsEvolution, today: string): string {
  const unit = UNITS[granularity]
  const first = periods[0]
  if (!first || periods.length >= FULL_SERIES) return `${unit.by} · ${unit.full}`
  return `${unit.by} · desde ${startsAt(first.period.from, granularity, today)}`
}

function missingReason({ granularity, periods, trend }: MetricsEvolution, today: string): string {
  const unit = UNITS[granularity]
  const first = periods[0]
  if (first && first.period.from > trend.previous.period.from) {
    const since =
      granularity === 'WEEK'
        ? 'aún no tienes tantas'
        : `empezaste en ${month(first.period.from, today)}`
    return `${unit.compares}, y ${since}.`
  }
  return `${unit.compares}, y ${trend.previous.classes === 0 ? unit.noneBefore : unit.noneRecently}.`
}

function trendView(evolution: MetricsEvolution, today: string): TrendView {
  const { recent, previous, difference, trend } = evolution.trend
  if (
    trend === null ||
    difference === null ||
    recent.errorsPerClass === null ||
    previous.errorsPerClass === null
  ) {
    return { kind: 'missing', reason: missingReason(evolution, today) }
  }

  const unit = UNITS[evolution.granularity]
  const before = `${unit.previous} (${decimal.format(previous.errorsPerClass)}).`
  const change =
    trend === 'SAME'
      ? `casi lo mismo que ${before}`
      : `${decimal.format(Math.abs(difference))} ${difference < 0 ? 'menos' : 'más'} que ${before}`

  return {
    kind: 'verdict',
    title: unit.trend,
    average: decimal.format(recent.errorsPerClass),
    verdict: VERDICTS[trend],
    change,
    blockAverages: { previous: previous.errorsPerClass, recent: recent.errorsPerClass },
  }
}

function longName(from: string, granularity: Granularity, today: string): string {
  return granularity === 'WEEK'
    ? `${dayAndMonth.format(asDate(from))}${yearSuffix(from, today)}`
    : month(from, today)
}

function scopeOf({ granularity, periods }: MetricsEvolution, today: string): string {
  const first = periods[0]
  if (!first || periods.length >= FULL_SERIES) return UNITS[granularity].fullScope
  const { from } = first.period
  return granularity === 'WEEK'
    ? `desde el ${longName(from, granularity, today)}`
    : `desde ${month(from, today)}`
}

function gapsSentence({ granularity, periods }: MetricsEvolution, today: string): string {
  const gaps = periods
    .filter(({ metrics, inProgress }) => metrics.classes === 0 && !inProgress)
    .map(({ period }) => longName(period.from, granularity, today))
  if (gaps.length === 0) return ''
  if (granularity === 'MONTH') return ` En ${list.format(gaps)} no hubo clases.`
  const weeks = list.format(gaps.map((gap) => `del ${gap}`))
  return ` ${gaps.length === 1 ? 'La semana' : 'Las semanas'} ${weeks} no hubo clases.`
}

function averageCourse(evolution: MetricsEvolution, today: string): string {
  const { granularity, periods } = evolution
  const points = periods.flatMap(({ period, metrics, inProgress }) =>
    metrics.errorsPerClass === null
      ? []
      : [{ from: period.from, value: metrics.errorsPerClass, inProgress }],
  )
  const last = points.at(-1)
  const live = granularity === 'WEEK' && last?.inProgress ? last : null
  const history = live ? points.slice(0, -1) : points
  const [start] = history
  const end = history.at(-1)
  const liveText = live ? `esta semana, en curso, va por ${decimal.format(live.value)}` : ''
  if (!start || !end) return liveText

  if (history.length <= 2) {
    const values = history.map(
      ({ from, value, inProgress }) =>
        `${decimal.format(value)} en ${granularity === 'WEEK' ? 'la semana del ' : ''}${longName(from, granularity, today)}${inProgress ? ', en curso' : ''}`,
    )
    return [list.format(values), liveText].filter(Boolean).join(' y ')
  }

  const from = decimal.format(start.value)
  const to = decimal.format(end.value)
  const course =
    from === to
      ? `se mantiene en ${to}`
      : `${end.value < start.value ? 'baja' : 'sube'} de ${from} a ${to}`
  return [course, liveText].filter(Boolean).join(' y ')
}

function descriptionsOf(evolution: MetricsEvolution, today: string): EvolutionView['descriptions'] {
  const { granularity, periods } = evolution
  const scope = scopeOf(evolution, today)
  const gaps = gapsSentence(evolution, today)
  const course = averageCourse(evolution, today)
  const per = periods.length > 2 ? ` ${UNITS[granularity].per}` : ''
  return {
    average: `Media de errores por clase ${scope}${course ? `: ${course}` : ''}.${gaps}`,
    bars: `Errores y mejoras${per} ${scope}.${gaps}`,
  }
}

export function evolutionView(
  evolution: MetricsEvolution,
  { today, selectionLabel }: { today: string; selectionLabel: string },
): EvolutionView {
  const { granularity, periods } = evolution
  return {
    granularity,
    subtitle: subtitleOf(evolution, today),
    selectionLabel,
    periods: periods.map((period) => periodView(period, granularity, today)),
    trend: trendView(evolution, today),
    descriptions: descriptionsOf(evolution, today),
  }
}
