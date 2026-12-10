export interface DayRange {
  from: string
  to: string
}

export type Preset = 'week' | 'month' | 'threeMonths' | 'year'

export interface PeriodRanges {
  period: DayRange
  comparison: DayRange
}

export type PeriodChoice =
  | { kind: 'preset'; preset: Preset }
  | ({ kind: 'custom'; comparisonEdited: boolean } & PeriodRanges)

const MS_PER_DAY = 86_400_000

export function deviceTimeZone(): string {
  return new Intl.DateTimeFormat().resolvedOptions().timeZone
}

export function todayIn(timeZone: string, now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(now)
}

function toTime(day: string): number {
  return Date.parse(`${day}T00:00:00Z`)
}

function toDay(time: number): string {
  return new Date(time).toISOString().slice(0, 10)
}

function addDays(day: string, amount: number): string {
  return toDay(toTime(day) + amount * MS_PER_DAY)
}

function addMonths(day: string, amount: number): string {
  const date = new Date(toTime(day))
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth() + amount
  const lastOfMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return toDay(Date.UTC(year, month, Math.min(date.getUTCDate(), lastOfMonth)))
}

export function days({ from, to }: DayRange): number {
  return (toTime(to) - toTime(from)) / MS_PER_DAY + 1
}

export function isOrdered({ from, to }: DayRange): boolean {
  return from <= to
}

export function automaticComparison(period: DayRange): DayRange {
  return { from: addDays(period.from, -days(period)), to: addDays(period.from, -1) }
}

function shiftedBack(period: DayRange, months: number): DayRange {
  return { from: addMonths(period.from, -months), to: addMonths(period.to, -months) }
}

export function presetRanges(preset: Preset, today: string): PeriodRanges {
  switch (preset) {
    case 'week': {
      const daysSinceMonday = (new Date(toTime(today)).getUTCDay() + 6) % 7
      const period = { from: addDays(today, -daysSinceMonday), to: today }
      return { period, comparison: { from: addDays(period.from, -7), to: addDays(today, -7) } }
    }
    case 'month': {
      const period = { from: `${today.slice(0, 7)}-01`, to: today }
      return { period, comparison: shiftedBack(period, 1) }
    }
    case 'threeMonths': {
      const period = { from: addMonths(today, -3), to: today }
      const comparison = { from: addMonths(today, -6), to: addDays(period.from, -1) }
      return { period, comparison }
    }
    case 'year': {
      const period = { from: `${today.slice(0, 4)}-01-01`, to: today }
      return { period, comparison: shiftedBack(period, 12) }
    }
  }
}

export function rangesFor(choice: PeriodChoice, today: string): PeriodRanges {
  return choice.kind === 'preset'
    ? presetRanges(choice.preset, today)
    : { period: choice.period, comparison: choice.comparison }
}
