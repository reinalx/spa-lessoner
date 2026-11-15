import { describe, expect, it } from 'vitest'
import { defaultTitle, displayTitle } from './classSession'

describe('defaultTitle', () => {
  it('names the class after the weekday, day and month, without commas or dots', () => {
    expect(defaultTitle(new Date(2026, 9, 13, 18, 0))).toBe('Clase del mar 13 oct')
  })

  it('abbreviates September as sept', () => {
    expect(defaultTitle(new Date(2026, 8, 1, 9, 0))).toBe('Clase del mar 1 sept')
  })
})

describe('displayTitle', () => {
  const session = {
    id: 'a',
    note: null,
    endedAt: null,
    startedAt: new Date(2026, 9, 12, 18, 0).toISOString(),
  }

  it('prefers the title of the class', () => {
    expect(displayTitle({ ...session, title: 'Clase con Sarah' })).toBe('Clase con Sarah')
  })

  it('falls back to the default name of its start date', () => {
    expect(displayTitle({ ...session, title: null })).toBe('Clase del lun 12 oct')
  })
})
