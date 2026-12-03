import { describe, expect, it } from 'vitest'
import { tagNamed } from '@/features/tags'
import { entry } from '../testing/entriesHandlers'
import type { EntryDraft } from './entryDraft'
import { draftFromEntry, missingToComplete, pendingNotice, toEditRequest } from './entryEdit'

const grammar = tagNamed('Gramática')
const articles = tagNamed('Artículos')
const saved = entry({
  originalText: 'I have 30 years',
  correctedText: 'I am 30 years old',
  explanation: 'Age goes with to be',
  pending: false,
  tags: [grammar],
})

describe('draftFromEntry', () => {
  it('takes the values of the entry', () => {
    expect(draftFromEntry(saved)).toEqual({
      type: 'ERROR',
      originalText: 'I have 30 years',
      correctedText: 'I am 30 years old',
      explanation: 'Age goes with to be',
      tagIds: [grammar.id],
      classSessionId: null,
    })
  })

  it('takes the class of the entry', () => {
    expect(draftFromEntry(entry({ classSessionId: 'class-1' })).classSessionId).toBe('class-1')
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

  it('sends the phrases on a single line', () => {
    const draft = { ...draftFromEntry(saved), correctedText: 'I am\nthirty' }

    expect(toEditRequest(saved, draft)).toEqual({ correctedText: 'I am thirty' })
  })

  it('sends the type only when it changed', () => {
    const draft = draftFromEntry(saved)

    expect(toEditRequest(saved, { ...draft, type: 'IMPROVEMENT' })).toEqual({ type: 'IMPROVEMENT' })
    expect(toEditRequest(saved, draft)).toBeNull()
  })

  it('has each changed field', () => {
    const draft: EntryDraft = {
      type: 'ERROR',
      originalText: 'a',
      correctedText: 'b',
      explanation: 'c',
      tagIds: [articles.id],
      classSessionId: null,
    }

    expect(toEditRequest(saved, draft)).toEqual({
      originalText: 'a',
      correctedText: 'b',
      explanation: 'c',
      tagIds: [articles.id],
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

  it('sends the whole list of tags when the set changes', () => {
    const draft = { ...draftFromEntry(saved), tagIds: [articles.id, grammar.id] }

    expect(toEditRequest(saved, draft)).toEqual({ tagIds: [articles.id, grammar.id] })
  })

  it('sends an empty list when all the tags were removed', () => {
    expect(toEditRequest(saved, { ...draftFromEntry(saved), tagIds: [] })).toEqual({ tagIds: [] })
  })

  it('is null when the same tags come in another order', () => {
    const tagged = entry({ ...saved, tags: [grammar, articles] })

    expect(
      toEditRequest(tagged, { ...draftFromEntry(tagged), tagIds: [articles.id, grammar.id] }),
    ).toBeNull()
  })

  it('is null for an entry without explanation that still has none', () => {
    const pending = entry({ explanation: null })

    expect(toEditRequest(pending, { ...draftFromEntry(pending), explanation: '  ' })).toBeNull()
  })
})

describe('toEditRequest with the class', () => {
  const inClass = entry({ ...saved, classSessionId: 'class-1' })

  it('has only the class when it is the only change', () => {
    expect(
      toEditRequest(inClass, { ...draftFromEntry(inClass), classSessionId: 'class-2' }),
    ).toEqual({ classSession: { id: 'class-2' } })
  })

  it('sends a null id to take the entry out of its class', () => {
    expect(toEditRequest(inClass, { ...draftFromEntry(inClass), classSessionId: null })).toEqual({
      classSession: { id: null },
    })
  })

  it('sends the class of an entry without one', () => {
    expect(toEditRequest(saved, { ...draftFromEntry(saved), classSessionId: 'class-2' })).toEqual({
      classSession: { id: 'class-2' },
    })
  })

  it('does not send the class when it is the same', () => {
    expect(toEditRequest(inClass, draftFromEntry(inClass))).toBeNull()
    expect(
      toEditRequest(inClass, { ...draftFromEntry(inClass), correctedText: 'I am thirty' }),
    ).not.toHaveProperty('classSession')
  })
})

describe('missingToComplete', () => {
  const complete = draftFromEntry(saved)

  it.each([
    ['the explanation while it is blank', { explanation: ' ' }, ['explanation']],
    ['the tags while there is none', { tagIds: [] }, ['tags']],
    ['both', { explanation: '', tagIds: [] }, ['explanation', 'tags']],
    ['nothing once both are there', {}, []],
  ])('asks for %s', (_case, change, expected) => {
    expect(missingToComplete({ ...complete, ...change })).toEqual(expected)
  })
})

describe('pendingNotice', () => {
  it.each([
    [['explanation'], 'Pendiente: falta la explicación'],
    [['tags'], 'Pendiente: faltan las etiquetas'],
    [['explanation', 'tags'], 'Pendiente: falta la explicación y las etiquetas'],
    [[], null],
  ] as const)('says what is missing: %j', (missing, expected) => {
    expect(pendingNotice(missing)).toBe(expected)
  })
})
