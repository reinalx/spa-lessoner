import { describe, expect, it } from 'vitest'
import { classBadges } from './classBadges'

const counts = (overrides: Partial<Parameters<typeof classBadges>[0]> = {}) => ({
  entryCount: 0,
  errorCount: 0,
  improvementCount: 0,
  pendingCount: 0,
  ...overrides,
})

describe('classBadges', () => {
  it('lists errors, improvements and pending entries in that order', () => {
    expect(
      classBadges(counts({ entryCount: 8, errorCount: 5, improvementCount: 1, pendingCount: 2 })),
    ).toEqual([
      { tone: 'error', label: '5 errores' },
      { tone: 'improvement', label: '1 mejora' },
      { tone: 'pending', label: '2 pendientes' },
    ])
  })

  it('leaves out what there is nothing to say about', () => {
    expect(classBadges(counts({ entryCount: 5, errorCount: 5, pendingCount: 1 }))).toEqual([
      { tone: 'error', label: '5 errores' },
      { tone: 'pending', label: '1 pendiente' },
    ])
  })

  it('shows only the improvements of a class that has only improvements', () => {
    expect(classBadges(counts({ entryCount: 3, improvementCount: 3 }))).toEqual([
      { tone: 'improvement', label: '3 mejoras' },
    ])
  })

  it('says there were no mistakes when the class has no entries at all', () => {
    expect(classBadges(counts())).toEqual([{ tone: 'success', label: 'Sin errores' }])
  })

  it('says nothing about a class whose entries are all complete and has no errors', () => {
    expect(classBadges(counts({ entryCount: 1, errorCount: 1 }))).toEqual([
      { tone: 'error', label: '1 error' },
    ])
  })
})
