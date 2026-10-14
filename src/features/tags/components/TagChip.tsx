import { Chip } from '@/shared/ui'
import type { Tag } from '../model/tag'
import { tagColor } from '../model/tagColor'

export function TagChip({ tag }: { tag: Pick<Tag, 'name' | 'color'> }) {
  return <Chip label={tag.name} tagColor={tagColor(tag.color)} />
}
