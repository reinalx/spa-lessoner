import { describe, expect, it } from 'vitest'
import { classSession } from '../testing/classSessionHandlers'
import { pendingStampText } from './pendingStamp'

const at = (day: number, hours: number, minutes: number) =>
  new Date(2026, 9, day, hours, minutes).toISOString()

describe('pendingStampText', () => {
  it('names the class by its title with the day and time of the entry', () => {
    const session = classSession({ title: 'Clase con Sarah', startedAt: at(13, 18, 0) })

    expect(pendingStampText(at(13, 18, 35), session)).toBe('Clase con Sarah · mar 13 oct · 18:35')
  })

  it('names a class without a title by its day', () => {
    const session = classSession({ title: null, startedAt: at(8, 20, 0) })

    expect(pendingStampText(at(8, 20, 2), session)).toBe('Clase del jue 8 oct · 20:02')
  })

  it('falls back to the day and time without a class', () => {
    expect(pendingStampText(at(8, 20, 2))).toBe('jue 8 oct · 20:02')
  })
})
