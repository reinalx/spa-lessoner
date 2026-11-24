import { formatEntryDateTime, formatEntryTime } from '@/features/entries'
import { defaultTitle, type ClassSession } from './classSession'

export function pendingStampText(occurredAt: string, session?: ClassSession): string {
  if (!session) return formatEntryDateTime(occurredAt)
  if (session.title) return `${session.title} · ${formatEntryDateTime(occurredAt)}`
  return `${defaultTitle(new Date(session.startedAt))} · ${formatEntryTime(occurredAt)}`
}
