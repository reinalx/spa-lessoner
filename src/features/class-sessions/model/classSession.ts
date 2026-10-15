import type { components } from '@/shared/api/schema'
import { shortDate } from '@/shared/format/shortDate'

export type ClassSession = components['schemas']['ClassSession']

export const classSessionsKey = ['class-sessions'] as const
export const activeClassSessionKey = ['class-sessions', 'active'] as const

export const TITLE_MAX_LENGTH = 120
export const NOTE_MAX_LENGTH = 1000

export function defaultTitle(date: Date): string {
  return `Clase del ${shortDate(date)}`
}

export function displayTitle(session: ClassSession): string {
  return session.title ?? defaultTitle(new Date(session.startedAt))
}
