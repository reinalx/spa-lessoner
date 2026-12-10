import { automaticComparison, days, isOrdered, type DayRange } from './periods'

export interface RangeDraft {
  period: DayRange
  comparison: DayRange | null
}

// A date input reports years such as 0002 while the year is still being typed.
export const EARLIEST_DAY = '1900-01-01'

function isFilled({ from, to }: DayRange): boolean {
  return from >= EARLIEST_DAY && to >= EARLIEST_DAY
}

function review(range: DayRange) {
  const filled = isFilled(range)
  const reversed = filled && !isOrdered(range)
  const valid = filled && !reversed
  return { range, reversed, valid, days: valid ? days(range) : 0 }
}

export function reviewDraft(draft: RangeDraft) {
  const period = review(draft.period)
  const automatic = period.valid ? automaticComparison(draft.period) : { from: '', to: '' }
  const comparison = review(draft.comparison ?? automatic)

  return {
    period,
    comparison,
    edited: draft.comparison !== null,
    ready: period.valid && comparison.valid,
    differentLength: period.valid && comparison.valid && period.days !== comparison.days,
  }
}
