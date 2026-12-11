import { describe, expect, it } from 'vitest'
import { tagNamed } from '@/features/tags'
import {
  NO_FILTERS,
  NO_TAG,
  activeFilters,
  toCriteria,
  withoutFilter,
  type EntryFilters,
} from './entryFilters'
import {
  desktopTagsLabel,
  entryCountLabel,
  filtersButtonLabel,
  periodLabel,
  seeEntriesLabel,
  tagsLabel,
} from './entryFilterLabels'

const MADRID = 'Europe/Madrid'

function filters(overrides: Partial<EntryFilters>): EntryFilters {
  return { ...NO_FILTERS, ...overrides }
}

function periodOn(now: string, preset: 'week' | 'month' | 'threeMonths') {
  const { occurredFrom, occurredTo } = toCriteria(
    filters({ period: { preset } }),
    new Date(now),
    MADRID,
  )
  return [occurredFrom, occurredTo]
}

describe('toCriteria', () => {
  it('asks for nothing without filters', () => {
    expect(toCriteria(NO_FILTERS, new Date(), MADRID)).toEqual({})
  })

  it('reads "this week" from Monday to Sunday, also on a Sunday', () => {
    expect(periodOn('2026-11-26T10:00:00Z', 'week')).toEqual(['2026-11-23', '2026-11-29'])
    expect(periodOn('2026-11-29T22:00:00Z', 'week')).toEqual(['2026-11-23', '2026-11-29'])
  })

  it('reads today in the time zone of the device', () => {
    expect(periodOn('2026-11-29T23:30:00Z', 'week')).toEqual(['2026-11-30', '2026-12-06'])
  })

  it('reads "this month" from the first to the last day', () => {
    expect(periodOn('2026-11-26T10:00:00Z', 'month')).toEqual(['2026-11-01', '2026-11-30'])
    expect(periodOn('2026-10-05T10:00:00Z', 'month')).toEqual(['2026-10-01', '2026-10-31'])
    expect(periodOn('2028-02-10T10:00:00Z', 'month')).toEqual(['2028-02-01', '2028-02-29'])
  })

  it('reads "last 3 months" from the same day three months ago until today', () => {
    expect(periodOn('2026-11-26T10:00:00Z', 'threeMonths')).toEqual(['2026-08-26', '2026-11-26'])
    expect(periodOn('2027-01-15T10:00:00Z', 'threeMonths')).toEqual(['2026-10-15', '2027-01-15'])
    expect(periodOn('2026-05-31T10:00:00Z', 'threeMonths')).toEqual(['2026-02-28', '2026-05-31'])
  })

  it('sends a custom period as it is, open on the missing side', () => {
    const from = filters({ period: { preset: 'custom', from: '2026-10-01', to: null } })

    expect(toCriteria(from, new Date(), MADRID)).toEqual({
      occurredFrom: '2026-10-01',
      timeZone: MADRID,
    })
  })

  it('treats a custom period without dates as no period', () => {
    const empty = filters({ period: { preset: 'custom', from: null, to: null } })

    expect(toCriteria(empty, new Date(), MADRID)).toEqual({})
    expect(activeFilters(empty)).toEqual([])
  })

  it('sends the rest of the filters with the names of the contract', () => {
    const all = filters({
      type: 'IMPROVEMENT',
      tagIds: ['a', 'b'],
      classSession: 'none',
      pendingOnly: true,
    })

    expect(toCriteria(all, new Date(), MADRID)).toEqual({
      type: 'IMPROVEMENT',
      tagId: ['a', 'b'],
      classSession: 'none',
      pending: true,
    })
  })
})

describe('toCriteria with «Sin etiqueta»', () => {
  const criteriaFor = (tagIds: string[]) =>
    toCriteria(filters({ tagIds }), new Date('2026-12-10T12:00:00Z'), MADRID)

  it('asks for the untagged entries without any tag id', () => {
    expect(criteriaFor([NO_TAG])).toEqual({ untagged: true })
  })

  it('asks for both when a tag is chosen too', () => {
    expect(criteriaFor(['t1', NO_TAG])).toEqual({ tagId: ['t1'], untagged: true })
  })
})

describe('active filters', () => {
  const all = filters({
    period: { preset: 'month' },
    type: 'ERROR',
    tagIds: ['a', 'b'],
    classSession: 'none',
    pendingOnly: true,
  })

  it('lists them in order and counts the tags as one', () => {
    expect(activeFilters(all)).toEqual(['period', 'type', 'tags', 'classSession', 'pending'])
  })

  it('removes only the given one', () => {
    expect(activeFilters(withoutFilter(all, 'tags'))).toEqual([
      'period',
      'type',
      'classSession',
      'pending',
    ])
  })
})

describe('filter labels', () => {
  it('names the period', () => {
    expect(periodLabel({ preset: 'month' })).toBe('Este mes')
    expect(periodLabel({ preset: 'custom', from: '2026-10-01', to: '2026-10-31' })).toBe(
      '1 oct – 31 oct',
    )
    expect(periodLabel({ preset: 'custom', from: '2026-10-01', to: null })).toBe('Desde 1 oct')
    expect(periodLabel({ preset: 'custom', from: null, to: '2026-10-31' })).toBe('Hasta 31 oct')
  })

  it('names the tags by the first one in the catalog order', () => {
    const grammar = tagNamed('Gramática')
    const tenses = tagNamed('Tiempos verbales')
    const catalog = [grammar, tenses]

    expect(tagsLabel([tenses.id, grammar.id], catalog)).toBe('Gramática +1')
    expect(tagsLabel([tenses.id], catalog)).toBe('Tiempos verbales')
  })

  it('names one tag on the desktop chip and counts several', () => {
    const grammar = tagNamed('Gramática')
    const tenses = tagNamed('Tiempos verbales')
    const catalog = [grammar, tenses]

    expect(desktopTagsLabel([grammar.id], catalog)).toBe('Gramática')
    expect(desktopTagsLabel([tenses.id, grammar.id], catalog)).toBe('2')
  })

  it('names «Sin etiqueta» behind the catalog', () => {
    const catalog = [tagNamed('Gramática')]
    const both = [NO_TAG, tagNamed('Gramática').id]

    expect(tagsLabel([NO_TAG], catalog)).toBe('Sin etiqueta')
    expect(tagsLabel(both, catalog)).toBe('Gramática +1')
    expect(desktopTagsLabel([NO_TAG], catalog)).toBe('Sin etiqueta')
    expect(desktopTagsLabel(both, catalog)).toBe('2')
  })

  it('counts the entries', () => {
    expect(entryCountLabel(1)).toBe('1 entrada')
    expect(entryCountLabel(12)).toBe('12 entradas')
    expect(seeEntriesLabel(1)).toBe('Ver 1 entrada')
    expect(seeEntriesLabel(12)).toBe('Ver 12 entradas')
    expect(seeEntriesLabel(0)).toBe('Ninguna entrada')
    expect(filtersButtonLabel(0)).toBe('Filtros')
    expect(filtersButtonLabel(1)).toBe('Filtros, 1 activo')
    expect(filtersButtonLabel(2)).toBe('Filtros, 2 activos')
  })
})
