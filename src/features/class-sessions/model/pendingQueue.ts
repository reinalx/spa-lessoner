import type { Entry } from '@/features/entries'

export function pendingQueue(entries: readonly Entry[]): Entry[] {
  return entries
    .filter(({ pending }) => pending)
    .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))
}
