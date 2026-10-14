import { describe, expect, it } from 'vitest'
import { markCorrection } from './correctionMarks'

describe('markCorrection', () => {
  it.each([
    ['The bridge was build in 1990.', 'The bridge was built in 1990.', 'built'],
    ['She explained me the problem.', 'She explained the problem to me.', 'the problem to me'],
    ['People say that he is very rich.', 'He is said to be very rich.', 'He is said to be'],
    ['I have 30 years.', 'I am 30 years old.', 'am 30 years old'],
  ])('marks the changed part of "%s"', (original, corrected, marked) => {
    expect(markCorrection(original, corrected).marked).toBe(marked)
  })

  it('keeps the text around the mark so that the three parts rebuild the sentence', () => {
    expect(
      markCorrection('The bridge was build in 1990.', 'The bridge was built in 1990.'),
    ).toEqual({
      before: 'The bridge was ',
      marked: 'built',
      after: ' in 1990.',
    })
  })

  it('marks nothing when nothing changes', () => {
    expect(markCorrection('It is fine.', 'It is fine.')).toEqual({
      before: 'It is fine.',
      marked: '',
      after: '',
    })
  })

  it('marks the whole sentence when nothing is in common', () => {
    expect(markCorrection('Hello', 'Goodbye now')).toEqual({
      before: '',
      marked: 'Goodbye now',
      after: '',
    })
  })
})
