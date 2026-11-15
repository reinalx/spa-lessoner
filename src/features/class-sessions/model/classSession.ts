import type { components } from '@/shared/api/schema'

export type ClassSession = components['schemas']['ClassSession']

export const classSessionsKey = ['class-sessions'] as const
export const activeClassSessionKey = ['class-sessions', 'active'] as const

export const TITLE_MAX_LENGTH = 120
export const NOTE_MAX_LENGTH = 1000

const SHORT_DATE: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }

export function shortDate(date: Date): string {
  return new Intl.DateTimeFormat('es-ES', SHORT_DATE)
    .formatToParts(date)
    .filter(({ type }) => type === 'weekday' || type === 'day' || type === 'month')
    .map(({ value }) => value.replace('.', ''))
    .join(' ')
}

export function defaultTitle(date: Date): string {
  return `Clase del ${shortDate(date)}`
}

export function displayTitle(session: ClassSession): string {
  return session.title ?? defaultTitle(new Date(session.startedAt))
}
