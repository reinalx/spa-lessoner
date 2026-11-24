import type { Entry } from '../api/entriesApi'
import { pendingGaps } from './pendingGaps'

const plural = (count: number, one: string, many: string) =>
  count === 1 ? one : `${count.toString()} ${many}`

export function pendingChip(count: number): string {
  return count === 0 ? 'Al día' : plural(count, '1 pendiente', 'pendientes')
}

export function pendingTabLabel(count: number): string {
  return `, ${plural(count, '1 pendiente', 'pendientes')}`
}

export function pendingBanner(count: number): { title: string; text: string } {
  return {
    title: plural(count, '1 entrada pendiente', 'entradas pendientes'),
    text:
      count === 1
        ? 'Le falta la explicación o las etiquetas'
        : 'Les falta la explicación o las etiquetas',
  }
}

export function pendingSubtitle(count: number): string {
  return `${plural(count, '1 entrada', 'entradas')} por completar, las más antiguas primero`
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
