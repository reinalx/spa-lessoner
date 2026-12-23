export function monthKey(date: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date(date))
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
