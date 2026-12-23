import { dayMonth } from '@/shared/format/dayMonth'
import { todayIn } from '@/shared/format/deviceDate'
import { shortDate } from '@/shared/format/shortDate'
import type { EntryReview } from '../api/practiceProgressApi'

const STEPS = 5
const DAYS_NAMED_BY_WEEKDAY = 7
const MS_PER_DAY = 86_400_000

const dayTime = (day: string) => Date.parse(`${day}T00:00:00Z`)

function dueLabel(dueAt: string, timeZone: string, now: Date): string {
  const due = new Date(dueAt)
  const daysAhead = (dayTime(todayIn(timeZone, due)) - dayTime(todayIn(timeZone, now))) / MS_PER_DAY
  if (daysAhead <= 0) return 'Hoy'
  if (daysAhead === 1) return 'Mañana'
  if (daysAhead > DAYS_NAMED_BY_WEEKDAY) return dayMonth(due)
  const day = shortDate(due)
  return day.charAt(0).toUpperCase() + day.slice(1)
}

export function reviewBlock(review: EntryReview | null, timeZone: string, now: Date) {
  if (!review) {
    return { state: 'Nueva', mastered: false, due: 'Hoy', filled: 0, answers: null }
  }
  const { level, mastered, dueAt, correctAnswers, wrongAnswers } = review
  return {
    state: mastered ? 'Dominada' : `Nivel ${level.toString()} de ${STEPS.toString()}`,
    mastered,
    due: dueLabel(dueAt, timeZone, now),
    filled: mastered ? STEPS : level,
    answers: {
      right: { count: correctAnswers, label: correctAnswers === 1 ? 'acierto' : 'aciertos' },
      wrong: { count: wrongAnswers, label: wrongAnswers === 1 ? 'fallo' : 'fallos' },
    },
  }
}
