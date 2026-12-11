import { describe, expect, it } from 'vitest'
import { evolutionGranularity, selectionLabel } from './evolutionGranularity'
import type { PeriodChoice, Preset } from './periods'

const preset = (name: Preset): PeriodChoice => ({ kind: 'preset', preset: name })

const custom = (from: string, to: string): PeriodChoice => ({
  kind: 'custom',
  period: { from, to },
  comparison: { from, to },
  comparisonEdited: false,
})

const granularityOf = (from: string, to: string) =>
  evolutionGranularity(custom(from, to), { from, to })

describe('evolutionGranularity', () => {
  it.each([
    ['week', 'WEEK'],
    ['month', 'MONTH'],
    ['threeMonths', 'MONTH'],
    ['year', 'MONTH'],
  ] as const)('follows the %s shortcut however long the period is', (name, expected) => {
    expect(evolutionGranularity(preset(name), { from: '2026-12-01', to: '2026-12-10' })).toBe(
      expected,
    )
  })

  it('goes by weeks up to 31 days of own dates and by months beyond', () => {
    expect(granularityOf('2026-03-01', '2026-03-31')).toBe('WEEK')
    expect(granularityOf('2026-03-01', '2026-04-01')).toBe('MONTH')
  })
})

describe('selectionLabel', () => {
  it.each([
    ['week', 'Esta semana'],
    ['month', 'Este mes'],
    ['threeMonths', 'Últimos 3 meses'],
    ['year', 'Este año'],
  ] as const)('names the %s shortcut', (name, expected) => {
    expect(selectionLabel(preset(name), '2026-12-10')).toBe(expected)
  })

  it('reads own dates as their range', () => {
    expect(selectionLabel(custom('2026-03-01', '2026-03-31'), '2026-12-10')).toBe('1–31 mar')
  })
})
