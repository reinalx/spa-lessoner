export function isLoggedLate(occurredAt: string, session: { endedAt?: string | null }): boolean {
  return !!session.endedAt && Date.parse(occurredAt) > Date.parse(session.endedAt)
}
