const DAY_MONTH: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }

export function dayMonth(date: Date): string {
  return new Intl.DateTimeFormat('es-ES', DAY_MONTH)
    .formatToParts(date)
    .filter(({ type }) => type === 'day' || type === 'month')
    .map(({ value }) => value.replace('.', ''))
    .join(' ')
}
