import type { ReactNode } from 'react'
import type { TextRange } from './textRanges'
import styles from './HighlightedText.module.css'

function fitted(ranges: readonly TextRange[], length: number): TextRange[] {
  const sorted = [...ranges].sort((a, b) => a.start - b.start)
  const result: TextRange[] = []
  let cursor = 0
  for (const range of sorted) {
    const start = Math.max(range.start, cursor, 0)
    const end = Math.min(range.end, length)
    if (start >= end) continue
    result.push({ start, end })
    cursor = end
  }
  return result
}

export function HighlightedText({
  text,
  ranges = [],
  markClassName = styles.match,
}: {
  text: string
  ranges?: readonly TextRange[]
  markClassName?: string
}) {
  const parts: ReactNode[] = []
  let cursor = 0
  for (const { start, end } of fitted(ranges, text.length)) {
    if (start > cursor) parts.push(text.slice(cursor, start))
    parts.push(
      <mark key={start} className={markClassName}>
        {text.slice(start, end)}
      </mark>,
    )
    cursor = end
  }
  if (cursor < text.length) parts.push(text.slice(cursor))
  return <>{parts}</>
}
