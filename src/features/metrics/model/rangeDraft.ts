import { automaticComparison, days, isOrdered, type DayRange } from './periods'

export interface RangeDraft {
  period: DayRange
  comparison: DayRange | null
}

// A date input reports years such as 0002 while the year is still being typed.
export const EARLIEST_DAY = '1900-01-01'

function isFilled({ from, to }: DayRange, today: string): boolean {
  return [from, to].every((day) => day >= EARLIEST_DAY && day <= today)
}

function review(range: DayRange, today: string) {
  const filled = isFilled(range, today)
  const reversed = filled && !isOrdered(range)
  const valid = filled && !reversed
  return { range, reversed, valid, days: valid ? days(range) : 0 }
}

export function reviewDraft(draft: RangeDraft, today: string) {
  const period = review(draft.period, today)
  const automatic = period.valid ? automaticComparison(draft.period) : { from: '', to: '' }
  const comparison = review(draft.comparison ?? automatic, today)

  return {
    period,
    comparison,
    edited: draft.comparison !== null,
    ready: period.valid && comparison.valid,
    differentLength: period.valid && comparison.valid && period.days !== comparison.days,
  }
}
