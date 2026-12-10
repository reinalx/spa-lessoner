import { dayMonth } from '@/shared/format/dayMonth'
import type { DayRange } from './periods'

export function shortDay(day: string): string {
  // The approved copy abbreviates September as «sep»; Intl gives «sept».
  return dayMonth(new Date(`${day}T00:00:00`)).replace('sept', 'sep')
}

export function datedDay(day: string, today: string): string {
  const year = day.slice(0, 4)
  return year === today.slice(0, 4) ? shortDay(day) : `${shortDay(day)} ${year}`
}

export function rangeLabel({ from, to }: DayRange, today: string): string {
  const fromYear = from.slice(0, 4)
  const toYear = to.slice(0, 4)
  const suffix = toYear === today.slice(0, 4) ? '' : ` ${toYear}`

  if (from === to) return `${shortDay(to)}${suffix}`
  if (fromYear !== toYear) return `${shortDay(from)} ${fromYear} – ${shortDay(to)}${suffix}`
  const start =
    from.slice(0, 7) === to.slice(0, 7)
      ? `${String(Number(from.slice(8)))}–`
      : `${shortDay(from)} – `
  return `${start}${shortDay(to)}${suffix}`
}
