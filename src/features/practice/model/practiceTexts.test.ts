import { describe, expect, it } from 'vitest'
import {
  answeredOf,
  masteredLabel,
  newLabel,
  nextReviewDay,
  questionsLeft,
  unpracticedClasses,
} from './practiceTexts'

describe('practiceTexts', () => {
  it('pluralizes the classes, the new and the mastered labels', () => {
    expect(unpracticedClasses(2)).toBe('Llevas 2 clases sin repasar')
    expect(unpracticedClasses(1)).toBe('Llevas 1 clase sin repasar')
    expect(newLabel(6)).toBe('nuevas')
    expect(newLabel(1)).toBe('nueva')
    expect(masteredLabel(9)).toBe('dominadas')
    expect(masteredLabel(1)).toBe('dominada')
  })

  it('says how many questions were answered and how many are left', () => {
    expect(answeredOf(20)).toBe('de 20 respondidas')
    expect(questionsLeft(7, 20)).toBe('Lo que has respondido ya cuenta. Te quedan 13.')
  })

  it('writes the next review day with the weekday and the number within the next 7 days', () => {
    expect(nextReviewDay('2026-12-17', '2026-12-15')).toBe('jueves 17')
    expect(nextReviewDay('2026-12-22', '2026-12-15')).toBe('martes 22')
  })

  it('adds the month when the day is more than 7 days away', () => {
    expect(nextReviewDay('2027-01-18', '2026-12-15')).toBe('lunes 18 de enero')
    expect(nextReviewDay('2026-12-23', '2026-12-15')).toBe('miércoles 23 de diciembre')
  })
})
