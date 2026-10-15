const THRESHOLD = 3 * 60 * 60 * 1000
const STORAGE_PREFIX = 'lessoner.class-sessions.still-in-class.'

export function isAskingIfStillInClass(
  startedAt: string,
  confirmedAt: number | null,
  now: number,
): boolean {
  const since = Math.max(new Date(startedAt).getTime(), confirmedAt ?? 0)
  return now - since >= THRESHOLD
}

export function readStillInClass(sessionId: string): number | null {
  try {
    const stored = Number(localStorage.getItem(STORAGE_PREFIX + sessionId))
    return stored > 0 ? stored : null
  } catch {
    return null
  }
}

export function saveStillInClass(sessionId: string, confirmedAt: number): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + sessionId, String(confirmedAt))
  } catch {
    // Without storage the answer only lasts for this visit.
  }
}

export function clearStillInClass(sessionId: string): void {
  try {
    localStorage.removeItem(STORAGE_PREFIX + sessionId)
  } catch {
    // Nothing was stored without storage.
  }
}
