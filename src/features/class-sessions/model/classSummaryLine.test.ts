import { describe, expect, it } from 'vitest'
import { classSummaryLine } from './classSummaryLine'

const counts = (overrides: Partial<Parameters<typeof classSummaryLine>[0]> = {}) => ({
  entryCount: 0,
  errorCount: 0,
  improvementCount: 0,
  pendingCount: 0,
  ...overrides,
})

describe('classSummaryLine', () => {
  it('lists errors, improvements and pending entries in that order', () => {
    expect(
      classSummaryLine(
        counts({ entryCount: 8, errorCount: 5, improvementCount: 1, pendingCount: 2 }),
      ),
    ).toBe('5 errores · 1 mejora · 2 pendientes')
  })

  it('leaves out what there is nothing to say about', () => {
    expect(classSummaryLine(counts({ entryCount: 5, errorCount: 5, pendingCount: 1 }))).toBe(
      '5 errores · 1 pendiente',
    )
  })

  it('shows only the improvements of a class that has only improvements', () => {
    expect(classSummaryLine(counts({ entryCount: 3, improvementCount: 3 }))).toBe('3 mejoras')
  })

  it('says there were no mistakes when the class has no entries at all', () => {
    expect(classSummaryLine(counts())).toBe('Sin errores')
  })
})
