import { describe, expect, it } from 'vitest'
import { practiceSummary } from '../testing/practiceHandlers'
import { practiceView } from './practiceView'

describe('practiceView', () => {
  it('is loading until there is a summary, and an error when it failed without one', () => {
    expect(practiceView({ data: undefined, isError: false })).toBe('loading')
    expect(practiceView({ data: undefined, isError: true })).toBe('error')
  })

  it('keeps showing the summary when a refresh fails', () => {
    expect(practiceView({ data: practiceSummary(), isError: true })).toBe('due')
  })

  it('puts the review in progress before the empty, up to date and due views', () => {
    const inProgressTest = { id: 'test-1', answered: 7, questions: 20 }

    expect(practiceView({ data: practiceSummary({ inProgressTest }), isError: false })).toBe(
      'inProgress',
    )
    expect(
      practiceView({
        data: practiceSummary({ inProgressTest, totalEntries: 0, dueEntries: 0 }),
        isError: false,
      }),
    ).toBe('inProgress')
  })

  it('is empty without entries', () => {
    const data = practiceSummary({
      totalEntries: 0,
      dueEntries: 0,
      newEntries: 0,
      recallEntries: 0,
    })

    expect(practiceView({ data, isError: false })).toBe('empty')
  })

  it('is up to date with entries and nothing due', () => {
    const data = practiceSummary({ dueEntries: 0, newEntries: 0, recallEntries: 0 })

    expect(practiceView({ data, isError: false })).toBe('upToDate')
  })

  it('is due when there is something to review', () => {
    expect(practiceView({ data: practiceSummary(), isError: false })).toBe('due')
  })
})
