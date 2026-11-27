import { Chip, HighlightedText, type TextRange } from '@/shared/ui'
import type { Tag } from '../model/tag'
import { tagColor } from '../model/tagColor'

interface TagChipProps {
  tag: Pick<Tag, 'name' | 'color'>
  ranges?: readonly TextRange[]
}

export function TagChip({ tag, ranges }: TagChipProps) {
  const label = ranges?.length ? <HighlightedText text={tag.name} ranges={ranges} /> : tag.name
  return <Chip label={label} tagColor={tagColor(tag.color)} />
}
