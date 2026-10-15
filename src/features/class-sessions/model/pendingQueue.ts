import type { Entry } from '@/features/entries'

export function pendingQueue(entries: readonly Entry[]): Entry[] {
  return entries
    .filter(({ pending }) => pending)
    .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))
}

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
