import { HighlightedText } from '@/shared/ui'
import type { Entry, EntryHighlight } from '../api/entriesApi'
import { entryKind } from '../model/entryKind'

interface OriginalTextProps {
  entry: Entry
  highlight?: EntryHighlight
}

export function OriginalText({ entry, highlight }: OriginalTextProps) {
  const text = <HighlightedText text={entry.originalText} ranges={highlight?.originalText} />
  return entryKind(entry) === 'error' ? <del>{text}</del> : text
}
