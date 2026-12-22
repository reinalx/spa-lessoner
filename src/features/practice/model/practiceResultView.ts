import { todayIn } from '@/shared/format/deviceDate'
import type { PracticeAnswer, PracticeResult } from '../api/practiceTestsApi'

export type Grade = PracticeAnswer['grade']
export type Segment = Grade | 'UNANSWERED'

const GRADES: readonly Grade[] = ['WRONG', 'CORRECT_WITH_HINT', 'CORRECT']
const LEGEND_ORDER: readonly Grade[] = ['CORRECT', 'CORRECT_WITH_HINT', 'WRONG']

const GROUP_NAMES: Record<Grade, string> = {
  WRONG: 'Falladas',
  CORRECT_WITH_HINT: 'Con pista',
  CORRECT: 'Acertadas',
}

export const isIncomplete = (result: PracticeResult) => result.status === 'ABANDONED'

export function resultMessage({ perfect, scorePercentage }: PracticeResult): string {
  if (perfect) return '¡Perfecto!'
  if (scorePercentage >= 80) return '¡Muy bien!'
  return scorePercentage >= 50 ? 'Vas por buen camino' : 'Venga, ánimo'
}

function leftToReview(left: number): string {
  if (left === 0) return ''
  return left === 1
    ? ' La que falta sigue para repasar.'
    : ` Las ${left.toString()} que faltan siguen para repasar.`
}

export function resultDetail(result: PracticeResult): string {
  const { perfect, scorePercentage, answered, questions } = result
  const right = result.correct + result.correctWithHint
  const incomplete = isIncomplete(result)
  const left = incomplete ? leftToReview(questions - answered) : ''

  if (perfect) {
    return `${right.toString()} de ${answered.toString()}, y sin pedir ni una pista.`
  }
  if (scorePercentage < 50) {
    return `Los fallos son los que más te enseñan, y volverán pronto para que los practiques.${left}`
  }
  if (!incomplete) return `Has acertado ${right.toString()} de ${answered.toString()}.`
  const summary =
    answered === 1
      ? 'Has acertado la única que respondiste.'
      : `Has acertado ${right.toString()} de las ${answered.toString()} que respondiste.`
  return `${summary}${left}`
}

export const incompleteLabel = ({ answered, questions }: PracticeResult) =>
  `Incompleto · respondiste ${answered.toString()} de ${questions.toString()}`

export function resultSegments({ answers, questions }: PracticeResult): Segment[] {
  const unanswered = Math.max(questions - answers.length, 0)
  return [
    ...answers.map((answer) => answer.grade),
    ...Array<Segment>(unanswered).fill('UNANSWERED'),
  ]
}

export function answerGroups({ answers }: PracticeResult) {
  return GRADES.map((grade) => ({
    grade,
    name: GROUP_NAMES[grade],
    answers: answers.filter((answer) => answer.grade === grade),
  })).filter((group) => group.answers.length > 0)
}

function legendText(grade: Grade, count: number): string {
  if (grade === 'CORRECT') return `${count.toString()} bien`
  if (grade === 'CORRECT_WITH_HINT') return `${count.toString()} con pista`
  return `${count.toString()} ${count === 1 ? 'fallo' : 'fallos'}`
}

export function resultLegend(result: PracticeResult) {
  const counts: Record<Grade, number> = {
    CORRECT: result.correct,
    CORRECT_WITH_HINT: result.correctWithHint,
    WRONG: result.wrong,
  }
  return LEGEND_ORDER.filter((grade) => counts[grade] > 0).map((grade) => ({
    grade,
    text: legendText(grade, counts[grade]),
  }))
}

export function formatElapsed(milliseconds: number): string {
  const seconds = Math.round(milliseconds / 1000)
  if (seconds < 60) return `${seconds.toString()} s`
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes.toString()} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest === 0 ? `${hours.toString()} h` : `${hours.toString()} h ${rest.toString()} min`
}

export const responseText = (response: readonly string[]) =>
  response.map((text) => text || '(nada)').join(' · ')

const DAYS_AGO_WITH_MONTH = 7
const MS_PER_DAY = 86_400_000

const dayTime = (day: string) => Date.parse(`${day}T00:00:00Z`)

export function resultDay(finishedAt: string, timeZone: string, now: Date): string {
  const day = todayIn(timeZone, new Date(finishedAt))
  const today = todayIn(timeZone, now)
  const parts = new Intl.DateTimeFormat('es', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).formatToParts(dayTime(day))
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  const weekdayAndDay = `${part('weekday')} ${part('day')}`

  if (day.slice(0, 4) !== today.slice(0, 4)) {
    return `${weekdayAndDay} de ${part('month')} de ${part('year')}`
  }
  const daysAgo = (dayTime(today) - dayTime(day)) / MS_PER_DAY
  return daysAgo >= DAYS_AGO_WITH_MONTH ? `${weekdayAndDay} de ${part('month')}` : weekdayAndDay
}
