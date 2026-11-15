import type { Tag } from './tag'

export const VISIBLE_TAGS = 6

export function visibleTags(
  tags: readonly Tag[],
  selectedIds: readonly string[],
  expanded: boolean,
  limit: number = VISIBLE_TAGS,
): readonly Tag[] {
  if (expanded) return tags
  return tags.filter((tag, index) => index < limit || selectedIds.includes(tag.id))
}
