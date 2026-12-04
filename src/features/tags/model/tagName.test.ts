import { describe, expect, it } from 'vitest'
import { formatEntryCount } from './formatEntryCount'
import { matchesTagSearch, normalizeTagName, sameTagName } from './tagName'

describe('tag names', () => {
  it('trims and collapses spaces', () => {
    expect(normalizeTagName('  Inglés   de oficina ')).toBe('Inglés de oficina')
  })

  it.each(['gramática', 'GRAMATICA', 'Gramatica'])('treats %s as Gramática', (name) => {
    expect(sameTagName(name, 'Gramática')).toBe(true)
  })

  it('searches ignoring case and accents', () => {
    expect(matchesTagSearch('Collocations', 'colloc')).toBe(true)
    expect(matchesTagSearch('Gramática', 'gramatica')).toBe(true)
    expect(matchesTagSearch('Gramática', 'colloc')).toBe(false)
  })

  it.each([
    [0, 'Sin entradas'],
    [1, '1 entrada'],
    [9, '9 entradas'],
  ])('counts %i entries', (count, text) => {
    expect(formatEntryCount(count)).toBe(text)
  })
})
