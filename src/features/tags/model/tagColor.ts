import { TAG_COLORS, type TagColor } from '@/shared/ui'
import type { TagColorKey } from './tag'

const PALETTE: Record<TagColorKey, TagColor> = {
  INDIGO: TAG_COLORS.indigo,
  GREEN: TAG_COLORS.green,
  ORANGE: TAG_COLORS.orange,
  PINK: TAG_COLORS.pink,
  SKY: TAG_COLORS.sky,
  PURPLE: TAG_COLORS.purple,
  YELLOW: TAG_COLORS.yellow,
  TEAL: TAG_COLORS.teal,
  LIME: TAG_COLORS.lime,
  CYAN: TAG_COLORS.cyan,
  RED: TAG_COLORS.red,
  SLATE: TAG_COLORS.slate,
}

const NEUTRAL: TagColor = { background: 'var(--color-paper)', foreground: 'var(--color-ink)' }

export function tagColor(key: string): TagColor {
  return Object.hasOwn(PALETTE, key) ? PALETTE[key as TagColorKey] : NEUTRAL
}
