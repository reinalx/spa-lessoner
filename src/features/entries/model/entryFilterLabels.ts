import { dayMonth } from '@/shared/format/dayMonth'
import type { EntryType } from '../api/entriesApi'
import type { PeriodFilter, PeriodPreset } from './entryFilters'

export const PERIOD_PRESET_LABELS: Record<PeriodPreset, string> = {
  week: 'Esta semana',
  month: 'Este mes',
  threeMonths: 'Últimos 3 meses',
}

export const ENTRY_TYPE_LABELS: Record<EntryType, string> = {
  ERROR: 'Error',
  IMPROVEMENT: 'Mejora',
}

export const FILTER_NAMES = {
  period: 'Periodo',
  type: 'Tipo',
  tags: 'Etiquetas',
  classSession: 'Clase',
  pending: 'Pendientes',
} as const

export const PENDING_LABEL = 'Pendientes'
export const TAGS_HELP = 'Salen las que tengan cualquiera de las elegidas.'

function calendarDay(isoDay: string): Date {
  const [year, month, day] = isoDay.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function periodLabel(period: PeriodFilter): string {
  if (period.preset !== 'custom') return PERIOD_PRESET_LABELS[period.preset]
  const from = period.from && dayMonth(calendarDay(period.from))
  const to = period.to && dayMonth(calendarDay(period.to))
  if (from && to) return `${from} – ${to}`
  return from ? `Desde ${from}` : `Hasta ${to ?? ''}`
}

export function tagsLabel(
  tagIds: readonly string[],
  catalog: readonly { id: string; name: string }[],
): string {
  const first = catalog.find(({ id }) => tagIds.includes(id))
  if (!first) return FILTER_NAMES.tags
  return tagIds.length > 1 ? `${first.name} +${tagIds.length - 1}` : first.name
}

export function entryCountLabel(count: number): string {
  return count === 1 ? '1 entrada' : `${count} entradas`
}

export function seeEntriesLabel(count: number): string {
  if (count === 0) return 'Ninguna entrada'
  return count === 1 ? 'Ver 1 entrada' : `Ver ${count} entradas`
}

export function filtersButtonLabel(active: number): string {
  if (active === 0) return 'Filtros'
  return active === 1 ? 'Filtros, 1 activo' : `Filtros, ${active} activos`
}
