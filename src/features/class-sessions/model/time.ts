import { shortDate } from '@/shared/format/shortDate'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

export function elapsedSince(startedAt: string, now: number): number {
  return Math.max(0, now - new Date(startedAt).getTime())
}

export function formatElapsed(startedAt: string, now: number): string {
  const minutes = Math.floor(elapsedSince(startedAt, now) / MINUTE)
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
}

export function formatDuration(milliseconds: number): string {
  const totalMinutes = Math.floor(milliseconds / MINUTE)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  const parts = []
  if (hours > 0) parts.push(`${hours.toString()} h`)
  if (minutes > 0 || hours === 0) {
    parts.push(`${hours > 0 ? pad(minutes) : minutes.toString()} min`)
  }
  return parts.join(' ')
}

export function formatDurationMinutes(minutes: number): string {
  return formatDuration(minutes * MINUTE)
}

export function formatClockTime(date: string | number): string {
  const time = new Date(date)
  return `${pad(time.getHours())}:${pad(time.getMinutes())}`
}

export function formatTimeRange(
  session: { startedAt: string; endedAt?: string | null },
  durationMinutes: number | null,
): string {
  const parts = [shortDate(new Date(session.startedAt))]
  const start = formatClockTime(session.startedAt)
  parts.push(session.endedAt ? `${start}–${formatClockTime(session.endedAt)}` : start)
  if (durationMinutes !== null) parts.push(formatDurationMinutes(durationMinutes))
  return parts.join(' · ')
}

export function describeStart(startedAt: string, now: number): string {
  const start = new Date(startedAt)
  const daysAgo = Math.round((startOfDay(new Date(now)) - startOfDay(start)) / DAY)
  const time = `a las ${pad(start.getHours())}:${pad(start.getMinutes())}`
  if (daysAgo === 0) return `hoy ${time}`
  if (daysAgo === 1) return `ayer ${time}`
  return `el ${shortDate(start)} ${time}`
}

export function describeStartedLine(startedAt: string, now: number): string {
  return `Empezó ${describeStart(startedAt, now).replace(/^hoy /, '')}`
}

export function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone
}

export function monthKey(startedAt: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date(startedAt))
  const part = (type: string) => parts.find((candidate) => candidate.type === type)?.value ?? ''
  return `${part('year')}-${part('month')}`
}

export function formatMonth(month: string): string {
  const [year = 0, number = 1] = month.split('-').map(Number)
  const name = new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', month: 'long' }).format(
    Date.UTC(year, number - 1, 15),
  )
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year.toString()}`
}

export function formatClassStart(startedAt: string): string {
  return `${shortDate(new Date(startedAt))} · ${formatClockTime(startedAt)}`
}
