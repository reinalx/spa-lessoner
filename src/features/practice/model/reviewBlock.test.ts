import { describe, expect, it } from 'vitest'
import { entryReview } from '../testing/practiceProgressHandlers'
import { reviewBlock } from './reviewBlock'

const NOW = new Date('2026-12-16T12:00:00Z')

const due = (dueAt: string, timeZone = 'UTC') =>
  reviewBlock(entryReview({ dueAt }), timeZone, NOW).due

describe('reviewBlock', () => {
  it.each([
    ['2026-12-13T00:00:00Z', 'Hoy'],
    ['2026-12-16T23:00:00Z', 'Hoy'],
    ['2026-12-17T01:00:00Z', 'Mañana'],
    ['2026-12-23T10:00:00Z', 'Mié 23 dic'],
    ['2026-12-24T10:00:00Z', '24 dic'],
    ['2027-02-14T10:00:00Z', '14 feb'],
  ])('writes the day of %s as «%s»', (dueAt, expected) => {
    expect(due(dueAt)).toBe(expected)
  })

  it('takes the day in the time zone of the device', () => {
    expect(due('2026-12-16T23:30:00Z', 'Europe/Madrid')).toBe('Mañana')
  })

  it('shows an entry never reviewed as new, due today', () => {
    expect(reviewBlock(null, 'UTC', NOW)).toEqual({
      state: 'Nueva',
      mastered: false,
      due: 'Hoy',
      filled: 0,
      answers: null,
    })
  })

  it('fills the steps up to the level, and all of them once mastered', () => {
    const level = reviewBlock(entryReview({ level: 3 }), 'UTC', NOW)
    const mastered = reviewBlock(entryReview({ level: 5, mastered: true }), 'UTC', NOW)

    expect(level).toMatchObject({ state: 'Nivel 3 de 5', filled: 3 })
    expect(mastered).toMatchObject({ state: 'Dominada', filled: 5 })
  })

  it('speaks in singular of one right and one wrong answer', () => {
    const review = entryReview({ correctAnswers: 1, wrongAnswers: 1 })

    expect(reviewBlock(review, 'UTC', NOW).answers).toEqual({
      right: { count: 1, label: 'acierto' },
      wrong: { count: 1, label: 'fallo' },
    })
  })
})
