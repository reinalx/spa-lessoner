import { dayMonth } from '@/shared/format/dayMonth'
import type { EntryType } from '../api/entriesApi'
import { NO_TAG, type PeriodChoice, type PeriodFilter, type PeriodPreset } from './entryFilters'

export const PERIOD_PRESET_LABELS: Record<PeriodPreset, string> = {
  week: 'Esta semana',
  month: 'Este mes',
  threeMonths: 'Últimos 3 meses',
}

export const PERIOD_CHOICE_LABELS: Record<PeriodChoice, string> = {
  ...PERIOD_PRESET_LABELS,
  custom: 'Personalizado',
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
export const TAGS_HELP = 'Con cualquiera de ellas'

function calendarDay(isoDay: string): Date {
  return new Date(`${isoDay}T00:00:00`)
}

export function periodLabel(period: PeriodFilter): string {
  if (period.preset !== 'custom') return PERIOD_PRESET_LABELS[period.preset]
  const from = period.from && dayMonth(calendarDay(period.from))
  const to = period.to && dayMonth(calendarDay(period.to))
  if (from && to) return `${from} – ${to}`
  return from ? `Desde ${from}` : `Hasta ${to ?? ''}`
}

export function tagChoices(catalog: readonly { id: string; name: string }[]) {
  return [...catalog, { id: NO_TAG, name: 'Sin etiqueta' }]
}

export function tagsLabel(
  tagIds: readonly string[],
  catalog: readonly { id: string; name: string }[],
): string {
  const first = tagChoices(catalog).find(({ id }) => tagIds.includes(id))
  if (!first) return FILTER_NAMES.tags
  return tagIds.length > 1 ? `${first.name} +${String(tagIds.length - 1)}` : first.name
}

export function desktopTagsLabel(
  tagIds: readonly string[],
  catalog: readonly { id: string; name: string }[],
): string {
  if (tagIds.length !== 1) return String(tagIds.length)
  return tagChoices(catalog).find(({ id }) => id === tagIds[0])?.name ?? '1'
}

export function entryCountLabel(count: number): string {
  return count === 1 ? '1 entrada' : `${String(count)} entradas`
}

export function entryCountStatus(count: number | undefined, filtering: boolean) {
  if (filtering) return 'Filtrando…'
  return count === undefined ? undefined : entryCountLabel(count)
}

export function seeEntriesLabel(count: number): string {
  if (count === 0) return 'Ninguna entrada'
  return count === 1 ? 'Ver 1 entrada' : `Ver ${String(count)} entradas`
}

export function filtersButtonLabel(active: number): string {
  if (active === 0) return 'Filtros'
  return active === 1 ? 'Filtros, 1 activo' : `Filtros, ${String(active)} activos`
}
