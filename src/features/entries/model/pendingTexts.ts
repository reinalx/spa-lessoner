import type { Entry } from '../api/entriesApi'
import { pendingGaps } from './pendingGaps'

const plural = (count: number, one: string, many: string) =>
  count === 1 ? one : `${count.toString()} ${many}`

export function pendingCount(count: number): string {
  return plural(count, '1 pendiente', 'pendientes')
}

export function pendingTabLabel(count: number): string {
  return `, ${pendingCount(count)}`
}

export function pendingBanner(count: number): string {
  return `${plural(count, '1 entrada', 'entradas')} por completar`
}

export function pendingSubtitle(count: number): string {
  return `${pendingBanner(count)}, las más antiguas primero`
}

export function missingShort(entry: Pick<Entry, 'explanation' | 'tags'>): string {
  const { explanation, tags } = pendingGaps(entry)
  if (explanation && tags) return 'Faltan explicación y etiquetas'
  return explanation ? 'Falta la explicación' : 'Faltan las etiquetas'
}

export function missingColumn(entry: Pick<Entry, 'explanation' | 'tags'>): string {
  const { explanation, tags } = pendingGaps(entry)
  if (explanation && tags) return 'Explicación y etiquetas'
  return explanation ? 'Explicación' : 'Etiquetas'
}
