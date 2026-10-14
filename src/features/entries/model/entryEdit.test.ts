import { describe, expect, it } from 'vitest'
import { tagNamed } from '@/features/tags'
import { entry } from '../testing/entriesHandlers'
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
      originalText: 'I have 30 years',
      correctedText: 'I am 30 years old',
      explanation: 'Age goes with to be',
      tagIds: [grammar.id],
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
    const draft = { originalText: 'a', correctedText: 'b', explanation: 'c', tagIds: [articles.id] }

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
