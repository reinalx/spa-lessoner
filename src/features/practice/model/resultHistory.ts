import type { Grade } from './practiceResultView'

// What the history entry of a result remembers, so that going back to it finds it as it was.
export interface ResultHistory {
  justFinished?: boolean
  openGroups?: Grade[]
}

export const justFinished: ResultHistory = { justFinished: true }

export function resultHistory(state: unknown): ResultHistory {
  return typeof state === 'object' && state !== null ? state : {}
}
