import { describe, expect, it } from 'vitest'
import { TAG_COLORS } from '@/shared/ui'
import type { TagColorKey } from './tag'
import { tagColor } from './tagColor'

const KEYS: TagColorKey[] = [
  'INDIGO',
  'GREEN',
  'ORANGE',
  'PINK',
  'SKY',
  'PURPLE',
  'YELLOW',
  'TEAL',
  'LIME',
  'CYAN',
  'RED',
  'SLATE',
]

function luminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast({ background, foreground }: { background: string; foreground: string }): number {
  const [light, dark] = [luminance(background), luminance(foreground)].sort((a, b) => b - a) as [
    number,
    number,
  ]
  return (light + 0.05) / (dark + 0.05)
}

describe('tagColor', () => {
  it.each(KEYS)('gives %s its own pair', (key) => {
    const pair = tagColor(key)

    expect(pair).toBe(TAG_COLORS[key.toLowerCase() as keyof typeof TAG_COLORS])
  })

  it('keeps the eight colors of the visual system', () => {
    expect(tagColor('INDIGO')).toEqual({ background: '#e0e7ff', foreground: '#3730a3' })
    expect(tagColor('ORANGE')).toEqual({ background: '#ffedd5', foreground: '#9a3412' })
    expect(tagColor('TEAL')).toEqual({ background: '#ccfbf1', foreground: '#115e59' })
  })

  it('has twelve different pairs, all readable', () => {
    const pairs = KEYS.map(tagColor)

    expect(new Set(pairs.map(({ background, foreground }) => background + foreground)).size).toBe(
      12,
    )
    for (const pair of pairs) expect(contrast(pair)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(['MAGENTA', '', 'toString', '__proto__'])(
    'paints an unknown color (%s) as neutral',
    (key) => {
      expect(tagColor(key)).toEqual({
        background: 'var(--color-paper)',
        foreground: 'var(--color-ink)',
      })
    },
  )
})
