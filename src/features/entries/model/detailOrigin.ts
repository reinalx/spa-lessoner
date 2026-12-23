export const entryDetailFromPractice = { fromPractice: true }

export function openedFromPractice(state: unknown): boolean {
  return typeof state === 'object' && state !== null && 'fromPractice' in state
}
