import { describe, expect, it } from 'vitest'
import { draftErrors, emptyDraft, sameContent, toRequest } from './entryDraft'

const draft = {
  originalText: '  I have 30 years ',
  correctedText: 'I am 30 years old',
  explanation: '',
}

describe('entryDraft', () => {
  it('trims the phrases and omits a blank explanation from the request', () => {
    expect(toRequest(draft)).toEqual({
      originalText: 'I have 30 years',
      correctedText: 'I am 30 years old',
    })
    expect(toRequest({ ...draft, explanation: '   ' })).not.toHaveProperty('explanation')
  })

  it('sends the trimmed explanation when it has text', () => {
    expect(toRequest({ ...draft, explanation: ' Age uses to be ' }).explanation).toBe(
      'Age uses to be',
    )
  })

  it('asks for every empty phrase, also when it only has spaces', () => {
    expect(draftErrors(emptyDraft)).toEqual({
      originalText: 'Escribe lo que dijiste',
      correctedText: 'Escribe cómo se dice',
    })
    expect(draftErrors({ ...draft, originalText: '   ' })).toEqual({
      originalText: 'Escribe lo que dijiste',
    })
    expect(draftErrors(draft)).toEqual({})
  })

  it('compares contents ignoring the spaces around them', () => {
    expect(
      sameContent(draft, { ...draft, originalText: 'I have 30 years', explanation: ' ' }),
    ).toBe(true)
    expect(sameContent(draft, { ...draft, correctedText: 'I am 30' })).toBe(false)
  })
})
