import type { Entry } from '../api/entriesApi'

export interface PendingGaps {
  explanation: boolean
  tags: boolean
}

export function pendingGaps({
  explanation,
  tags,
}: Pick<Entry, 'explanation' | 'tags'>): PendingGaps {
  return { explanation: !explanation?.trim(), tags: tags.length === 0 }
}

export function missingLabel(entry: Pick<Entry, 'explanation' | 'tags'>): string {
  const { explanation, tags } = pendingGaps(entry)
  if (explanation && tags) return 'Faltan la explicación y las etiquetas'
  return explanation ? 'Falta la explicación' : 'Faltan las etiquetas'
}
