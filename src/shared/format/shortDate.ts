const SHORT_DATE: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }

export function shortDate(date: Date): string {
  return new Intl.DateTimeFormat('es-ES', SHORT_DATE)
    .formatToParts(date)
    .filter(({ type }) => type === 'weekday' || type === 'day' || type === 'month')
    .map(({ value }) => value.replace('.', ''))
    .join(' ')
}
