import { describe, expect, it } from 'vitest'
import { tagNamed } from '@/features/tags'
import { entry } from '../testing/entriesHandlers'
import { missingLabel, pendingGaps } from './pendingGaps'

describe('pendingGaps', () => {
  it('asks for both the explanation and the tags when the entry has neither', () => {
    expect(pendingGaps(entry())).toEqual({ explanation: true, tags: true })
  })

  it('asks only for what the entry lacks', () => {
    expect(pendingGaps(entry({ explanation: 'Third person' }))).toEqual({
      explanation: false,
      tags: true,
    })
    expect(pendingGaps(entry({ tags: [tagNamed('Gramática')] }))).toEqual({
      explanation: true,
      tags: false,
    })
  })

  it('does not count a blank explanation as written', () => {
    expect(pendingGaps(entry({ explanation: '  ' })).explanation).toBe(true)
  })
})

describe('missingLabel', () => {
  it('names what the entry lacks', () => {
    expect(missingLabel(entry())).toBe('Faltan la explicación y las etiquetas')
    expect(missingLabel(entry({ explanation: 'Third person' }))).toBe('Faltan las etiquetas')
    expect(missingLabel(entry({ tags: [tagNamed('Gramática')] }))).toBe('Falta la explicación')
  })
})
