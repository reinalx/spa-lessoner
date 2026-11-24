import type { Entry } from '../api/entriesApi'

export interface EntryNeighbours {
  previous?: string
  next?: string
  isLast: boolean
}

export function neighbours(entries: readonly Entry[], id: string): EntryNeighbours {
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) return { isLast: false }
  return {
    previous: entries[index - 1]?.id,
    next: entries[index + 1]?.id,
    isLast: index === entries.length - 1,
  }
}
