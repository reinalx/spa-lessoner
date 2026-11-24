import type { Entry } from '@/features/entries'
import type { ClassSessionEntries, ClassSessionSummary } from '../api/classSessionsApi'
import { classSessionsKey } from './classSession'
import { withKindChange } from './classSessionEntries'

export function classSessionSummaryKey(id: string) {
  return [...classSessionsKey, id, 'summary'] as const
}

export function pendingLabel(count: number): { title: string; hint: string } {
  const singular = count === 1
  return {
    title: singular ? '1 entrada pendiente' : `${count.toString()} entradas pendientes`,
    hint: `${singular ? 'Le falta' : 'Les falta'} la explicación o las etiquetas. Mejor ahora, que aún te acuerdas.`,
  }
}

export interface TopTagBar {
  tag: ClassSessionSummary['topTags'][number]['tag']
  count: number
  width: number
}

export function topTagBars(topTags: ClassSessionSummary['topTags']): TopTagBar[] {
  const max = Math.max(...topTags.map(({ count }) => count))
  return topTags.map(({ tag, count }) => ({ tag, count, width: (count / max) * 100 }))
}

export function withEditedEntry(data: ClassSessionEntries, edited: Entry): ClassSessionEntries {
  const previous = data.entries.find(({ id }) => id === edited.id)
  return {
    ...withKindChange(data, previous, edited),
    entries: data.entries.map((entry) => (entry.id === edited.id ? edited : entry)),
  }
}

export function withPendingChange(
  summary: ClassSessionSummary,
  previous: Entry | undefined,
  edited: Entry,
): ClassSessionSummary {
  const counted = withKindChange(summary, previous, edited)
  if (!previous || previous.pending === edited.pending) return counted
  const delta = edited.pending ? 1 : -1
  return { ...counted, pendingCount: Math.max(0, counted.pendingCount + delta) }
}
