import { describe, expect, it } from 'vitest'
import { entry } from '../testing/entriesHandlers'
import { draftFromEntry, missingToComplete, toEditRequest } from './entryEdit'

const saved = entry({
  originalText: 'I have 30 years',
  correctedText: 'I am 30 years old',
  explanation: 'Age goes with to be',
  pending: false,
})

describe('draftFromEntry', () => {
  it('takes the values of the entry', () => {
    expect(draftFromEntry(saved)).toEqual({
      originalText: 'I have 30 years',
      correctedText: 'I am 30 years old',
      explanation: 'Age goes with to be',
    })
  })

  it('turns a missing explanation into an empty one', () => {
    expect(draftFromEntry(entry({ explanation: null })).explanation).toBe('')
  })
})

describe('toEditRequest', () => {
  it('has only the fields that changed, trimmed', () => {
    const draft = { ...draftFromEntry(saved), correctedText: '  I am thirty  ' }

    expect(toEditRequest(saved, draft)).toEqual({ correctedText: 'I am thirty' })
  })

  it('has each changed field', () => {
    const draft = { originalText: 'a', correctedText: 'b', explanation: 'c' }

    expect(toEditRequest(saved, draft)).toEqual({
      originalText: 'a',
      correctedText: 'b',
      explanation: 'c',
    })
  })

  it('sends an empty explanation when it was removed', () => {
    const draft = { ...draftFromEntry(saved), explanation: '   ' }

    expect(toEditRequest(saved, draft)).toEqual({ explanation: '' })
  })

  it.each([
    ['nothing changed', draftFromEntry(saved)],
    ['only spaces were added', { ...draftFromEntry(saved), originalText: ' I have 30 years ' }],
  ])('is null when %s', (_case, draft) => {
    expect(toEditRequest(saved, draft)).toBeNull()
  })

  it('is null for an entry without explanation that still has none', () => {
    const pending = entry({ explanation: null })

    expect(toEditRequest(pending, { ...draftFromEntry(pending), explanation: '  ' })).toBeNull()
  })
})

describe('missingToComplete', () => {
  it('asks for the explanation while it is blank', () => {
    expect(missingToComplete({ ...draftFromEntry(saved), explanation: ' ' })).toEqual([
      'explanation',
    ])
  })

  it('asks for nothing once the explanation is written', () => {
    expect(missingToComplete(draftFromEntry(saved))).toEqual([])
  })
})
