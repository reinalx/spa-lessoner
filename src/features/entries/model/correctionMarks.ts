export interface CorrectionMarks {
  before: string
  marked: string
  after: string
}

interface Piece {
  text: string
  start: number
  end: number
}

function pieces(text: string): Piece[] {
  return Array.from(text.matchAll(/[^\s.,;:!?¿¡]+|[.,;:!?¿¡]+/g), (match) => ({
    text: match[0],
    start: match.index,
    end: match.index + match[0].length,
  }))
}

function commonPrefix(original: Piece[], corrected: Piece[]): number {
  let count = 0
  while (
    count < original.length &&
    count < corrected.length &&
    original[count]?.text === corrected[count]?.text
  ) {
    count++
  }
  return count
}

function commonSuffix(original: Piece[], corrected: Piece[], prefix: number): number {
  const room = Math.min(original.length, corrected.length) - prefix
  let count = 0
  while (
    count < room &&
    original[original.length - 1 - count]?.text === corrected[corrected.length - 1 - count]?.text
  ) {
    count++
  }
  return count
}

export function markCorrection(original: string, corrected: string): CorrectionMarks {
  const originalPieces = pieces(original)
  const correctedPieces = pieces(corrected)
  const prefix = commonPrefix(originalPieces, correctedPieces)
  const suffix = commonSuffix(originalPieces, correctedPieces, prefix)

  const first = correctedPieces[prefix]
  const last = correctedPieces[correctedPieces.length - suffix - 1]
  if (!first || !last || last.end <= first.start) {
    return { before: corrected, marked: '', after: '' }
  }
  return {
    before: corrected.slice(0, first.start),
    marked: corrected.slice(first.start, last.end),
    after: corrected.slice(last.end),
  }
}
