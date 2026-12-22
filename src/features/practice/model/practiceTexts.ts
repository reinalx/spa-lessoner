const DAYS_AHEAD_WITHOUT_MONTH = 7
const MS_PER_DAY = 86_400_000

const plural = (count: number, one: string, many: string) =>
  `${count.toString()} ${count === 1 ? one : many}`

export const unpracticedClasses = (count: number) =>
  `Llevas ${plural(count, 'clase', 'clases')} sin repasar`

export const newLabel = (count: number) => (count === 1 ? 'nueva' : 'nuevas')

export const RECALL_LABEL = 'para recordar'

export const masteredLabel = (count: number) => (count === 1 ? 'dominada' : 'dominadas')

export const masteredNote = (count: number) =>
  count === 1 ? 'Vuelve a los 60 días para comprobarla' : 'Vuelven a los 60 días para comprobarlas'

export const answeredOf = (questions: number) => `de ${questions.toString()} respondidas`

export const questionsLeft = (answered: number, questions: number) =>
  `Lo que has respondido ya cuenta. Te quedan ${(questions - answered).toString()}.`

function dayTime(day: string): number {
  return Date.parse(`${day}T00:00:00Z`)
}

export function nextReviewDay(date: string, today: string): string {
  const parts = new Intl.DateTimeFormat('es', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).formatToParts(dayTime(date))
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  const weekdayAndDay = `${part('weekday')} ${part('day')}`
  const daysAhead = (dayTime(date) - dayTime(today)) / MS_PER_DAY
  return daysAhead <= DAYS_AHEAD_WITHOUT_MONTH
    ? weekdayAndDay
    : `${weekdayAndDay} de ${part('month')}`
}
