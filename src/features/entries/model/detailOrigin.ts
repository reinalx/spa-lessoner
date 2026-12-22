export const entryDetailFromResult = { fromResult: true }

export function openedFromResult(state: unknown): boolean {
  return typeof state === 'object' && state !== null && 'fromResult' in state
}
