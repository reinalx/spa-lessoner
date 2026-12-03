import { Chip, HighlightedText, type TextRange } from '@/shared/ui'
import type { Tag } from '../model/tag'

interface TagChipProps {
  tag: Pick<Tag, 'name'>
  ranges?: readonly TextRange[]
}

export function TagChip({ tag, ranges }: TagChipProps) {
  const label = ranges?.length ? <HighlightedText text={tag.name} ranges={ranges} /> : tag.name
  return <Chip label={label} />
}
