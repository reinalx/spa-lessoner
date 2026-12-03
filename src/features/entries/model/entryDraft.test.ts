import { describe, expect, it } from 'vitest'
import {
  draftErrors,
  emptyDraft,
  sameContent,
  toRequest,
  withoutTags,
  type EntryDraft,
} from './entryDraft'

const draft: EntryDraft = {
  type: 'ERROR',
  originalText: '  I have 30 years ',
  correctedText: 'I am 30 years old',
  explanation: '',
  tagIds: [],
  classSessionId: null,
}

describe('entryDraft', () => {
  it('sends the type and counts another type as other content', () => {
    expect(toRequest(draft).type).toBe('ERROR')
    expect(toRequest({ ...draft, type: 'IMPROVEMENT' }).type).toBe('IMPROVEMENT')
    expect(sameContent(draft, { ...draft, type: 'IMPROVEMENT' })).toBe(false)
  })

  it('trims the phrases and omits a blank explanation from the request', () => {
    expect(toRequest(draft)).toEqual({
      type: 'ERROR',
      originalText: 'I have 30 years',
      correctedText: 'I am 30 years old',
    })
    expect(toRequest({ ...draft, explanation: '   ' })).not.toHaveProperty('explanation')
  })

  it('sends each phrase on a single line', () => {
    const request = toRequest({
      ...draft,
      originalText: 'She explained me\n the problem',
      correctedText: 'She explained\r\nthe problem to me\n',
    })

    expect(request.originalText).toBe('She explained me the problem')
    expect(request.correctedText).toBe('She explained the problem to me')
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

  it('sends tagIds only when there is any', () => {
    expect(toRequest(draft)).not.toHaveProperty('tagIds')
    expect(toRequest({ ...draft, tagIds: ['a', 'b'] }).tagIds).toEqual(['a', 'b'])
  })

  it('compares the tags as a set', () => {
    const tagged = { ...draft, tagIds: ['a', 'b'] }

    expect(sameContent(tagged, { ...draft, tagIds: ['b', 'a'] })).toBe(true)
    expect(sameContent(tagged, { ...draft, tagIds: ['a'] })).toBe(false)
    expect(sameContent(tagged, { ...draft, tagIds: ['a', 'c'] })).toBe(false)
    expect(sameContent(tagged, draft)).toBe(false)
  })

  it('drops the tags that no longer exist', () => {
    const tagged = { ...draft, tagIds: ['a', 'b', 'c'] }

    expect(withoutTags(tagged, ['b', 'z']).tagIds).toEqual(['a', 'c'])
    expect(withoutTags(tagged, [])).toEqual(tagged)
  })

  it('sends no classSession without class, so the server may pick the one in progress', () => {
    expect(toRequest(draft)).not.toHaveProperty('classSession')
  })

  it('sends the class chosen', () => {
    expect(toRequest({ ...draft, classSessionId: 'class-1' }).classSession).toEqual({
      id: 'class-1',
    })
  })

  it('takes another class as another content', () => {
    const chosen = { ...draft, classSessionId: 'class-1' }

    expect(sameContent(chosen, { ...chosen })).toBe(true)
    expect(sameContent(chosen, { ...chosen, classSessionId: 'class-2' })).toBe(false)
    expect(sameContent(chosen, draft)).toBe(false)
  })
})
