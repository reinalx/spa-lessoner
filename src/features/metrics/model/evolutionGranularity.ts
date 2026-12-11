import type { EvolutionGranularity } from '../api/metricsApi'
import { days, type DayRange, type PeriodChoice, type Preset } from './periods'
import { rangeLabel } from './rangeLabel'

const LONGEST_RANGE_BY_WEEKS = 31

const SELECTIONS: Record<Preset, string> = {
  week: 'Esta semana',
  month: 'Este mes',
  threeMonths: 'Últimos 3 meses',
  year: 'Este año',
}

export function evolutionGranularity(choice: PeriodChoice, period: DayRange): EvolutionGranularity {
  if (choice.kind === 'custom') return days(period) <= LONGEST_RANGE_BY_WEEKS ? 'WEEK' : 'MONTH'
  return choice.preset === 'week' ? 'WEEK' : 'MONTH'
}

export function selectionLabel(choice: PeriodChoice, today: string): string {
  return choice.kind === 'preset' ? SELECTIONS[choice.preset] : rangeLabel(choice.period, today)
}
