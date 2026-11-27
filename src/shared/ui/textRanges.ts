export interface TextRange {
  start: number
  end: number
}

export function shiftRanges(ranges: readonly TextRange[], offset: number): TextRange[] {
  return ranges.map(({ start, end }) => ({ start: start - offset, end: end - offset }))
}
