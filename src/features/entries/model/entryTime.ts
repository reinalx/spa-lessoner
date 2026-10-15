import { shortDate } from '@/shared/format/shortDate'

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function formatEntryTime(occurredAt: string): string {
  const date = new Date(occurredAt)
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function formatEntryDateTime(occurredAt: string): string {
  return `${shortDate(new Date(occurredAt))} · ${formatEntryTime(occurredAt)}`
}
