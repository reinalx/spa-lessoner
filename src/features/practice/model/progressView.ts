import { dayMonth } from '@/shared/format/dayMonth'
import { todayIn } from '@/shared/format/deviceDate'
import { shortDate } from '@/shared/format/shortDate'
import type { EntryReview, PastTest, PracticeProgress } from '../api/practiceProgressApi'
import { formatElapsed } from './practiceResultView'

const STEPS = [
  { name: 'Nuevas', term: 'hoy' },
  { name: '1', term: '1 día' },
  { name: '2', term: '3 días' },
  { name: '3', term: '7 días' },
  { name: '4', term: '14 días' },
  { name: '5', term: '30 días' },
] as const

const EMPTY_BAR = 4
const BASE_BAR = 6
const TALLEST_EXTRA = { mobile: 54, desktop: 66 }

export interface LevelStep {
  level: number
  name: string
  term: string
  count: number
  height: number
}

export function levelSteps(
  { newEntries, levels }: Pick<PracticeProgress, 'newEntries' | 'levels'>,
  desktop: boolean,
): LevelStep[] {
  const counts = [
    newEntries,
    ...[1, 2, 3, 4, 5].map((level) => levels.find((step) => step.level === level)?.entries ?? 0),
  ]
  const most = Math.max(...counts)
  const extra = desktop ? TALLEST_EXTRA.desktop : TALLEST_EXTRA.mobile

  return STEPS.map(({ name, term }, level) => {
    const count = counts[level] ?? 0
    return {
      level,
      name: level === 0 ? name : `${desktop ? 'Nivel ' : 'N'}${name}`,
      term,
      count,
      height: count === 0 ? EMPTY_BAR : Math.round(BASE_BAR + (count / most) * extra),
    }
  })
}

const counted = (count: number, one: string, many: string) =>
  `${count.toString()} ${count === 1 ? one : many}`

export const testsCount = (count: number) => counted(count, 'repaso', 'repasos')

export const entriesCount = (count: number) => counted(count, 'entrada', 'entradas')

export function pastTestsSummary(total: number, incomplete: number): string {
  if (incomplete === 0) return testsCount(total)
  return `${testsCount(total)} · ${counted(incomplete, 'incompleto', 'incompletos')}`
}

export function resultsChartLabel(tests: readonly PastTest[]): string {
  const scores = tests.map(({ scorePercentage }) => scorePercentage).join(', ')
  return `Porcentaje de aciertos de tus últimos ${tests.length.toString()} repasos, del más antiguo al más reciente: ${scores}`
}

const yearIn = (timeZone: string, date: Date) => todayIn(timeZone, date).slice(0, 4)

function withYearIfPast(text: string, date: Date, timeZone: string, now: Date): string {
  const year = yearIn(timeZone, date)
  return year === yearIn(timeZone, now) ? text : `${text} ${year}`
}

export function pastTestDay(finishedAt: string, timeZone: string, now: Date): string {
  const date = new Date(finishedAt)
  const day = shortDate(date)
  return withYearIfPast(day.charAt(0).toUpperCase() + day.slice(1), date, timeZone, now)
}

export function pastTestDetail({ status, questions, answered, elapsedMs }: PastTest): string {
  const asked = counted(questions, 'pregunta', 'preguntas')
  const size = status === 'ABANDONED' ? `${answered.toString()} de ${asked}` : asked
  return `${size} · ${formatElapsed(elapsedMs)}`
}

export function masteredDetail(
  { masteredAt, dueAt }: Pick<EntryReview, 'masteredAt' | 'dueAt'>,
  timeZone: string,
  now: Date,
): string {
  const due = new Date(dueAt)
  const back =
    todayIn(timeZone, due) <= todayIn(timeZone, now) ? 'Vuelve hoy' : `Vuelve el ${dayMonth(due)}`
  if (!masteredAt) return back
  const mastered = new Date(masteredAt)
  return `Dominada el ${withYearIfPast(dayMonth(mastered), mastered, timeZone, now)} · ${back}`
}
