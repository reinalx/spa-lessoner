import { describe, expect, it } from 'vitest'
import { tagNamed } from '@/features/tags'
import {
  errorsByTag,
  NO_ERRORS_EITHER,
  NO_ERRORS_NOW,
  NO_TAG_COMPARISON,
  tagErrors,
} from '../testing/metricsHandlers'
import { errorsByTagView } from './errorsByTagView'

const LABELS = { periodLabel: '1–10 dic', comparisonLabel: '1–10 nov', desktop: false }

const view = (overrides: Parameters<typeof errorsByTag>[0] = {}, desktop = false) =>
  errorsByTagView(errorsByTag(overrides), { ...LABELS, desktop })

const row = (name: string) => view().rows.find((candidate) => candidate.name === name)

describe('errorsByTagView', () => {
  it('names both periods, and only this one without a comparison', () => {
    expect(view().subtitle).toBe('Errores por etiqueta · 1–10 dic frente a 1–10 nov')
    expect(view(NO_TAG_COMPARISON).subtitle).toBe('Errores por etiqueta · 1–10 dic')
  })

  it('ranks the tags with their verdicts, arrows and numbers before', () => {
    expect(view().state).toBe('ranking')
    expect(view().empty).toBeNull()
    expect(row('Tiempos verbales')).toMatchObject({
      count: 5,
      share: 100,
      before: 'antes 4',
      verdict: { arrow: '↑', label: 'Sube' },
      label: 'Tiempos verbales: 5 errores, 4 en 1–10 nov. Ver sus registros',
    })
    expect(row('Preposiciones')?.verdict).toMatchObject({ arrow: '↓', label: 'Baja' })
    expect(row('Gramática')?.verdict).toMatchObject({ arrow: '=', label: 'Estable' })
    expect(row('Phrasal verbs')?.verdict).toEqual({ tone: 'new', label: 'Nueva' })
    expect(row('Phrasal verbs')?.before).toBe('antes 0')
    expect(row('Collocations')).toMatchObject({ count: 0, share: 0 })
    expect(row('Gramática')?.share).toBe(60)
  })

  it('dims the untagged row and filters by «Sin etiqueta» from it', () => {
    expect(row('Sin etiqueta')).toMatchObject({ muted: true, tagIds: ['none'] })
    expect(row('Gramática')).toMatchObject({
      muted: false,
      tagIds: [tagNamed('Gramática').id],
    })
  })

  it('highlights the tags with most errors with their place', () => {
    expect(
      view().mostErrors.map(({ position, name, count, unit }) => [position, name, count, unit]),
    ).toEqual([
      [1, 'Tiempos verbales', 5, 'errores'],
      [2, 'Gramática', 3, 'errores'],
      [3, 'Preposiciones', 3, 'errores'],
    ])
    expect(view().mostErrors[0]?.label).toBe('1.º Tiempos verbales: 5 errores. Ver sus registros')
    expect(view({ mostErrors: [tagErrors('Gramática', 1, 0, 'NEW')] }).mostErrors[0]).toMatchObject(
      {
        unit: 'error',
        label: '1.º Gramática: 1 error. Ver sus registros',
      },
    )
  })

  it('says how many errors fewer each improved tag has', () => {
    expect(view().improvements?.map(({ name, phrase }) => [name, phrase])).toEqual([
      ['Preposiciones', '6 errores menos'],
      ['Collocations', 'Ya no la fallas'],
      ['Vocabulario', '2 errores menos'],
    ])
    expect(view().improvements?.[0]?.label).toBe(
      'Preposiciones: de 9 a 3 errores. Ver sus registros',
    )
    const one = view({ mostImproved: [tagErrors('Gramática', 3, 4, 'DOWN')] })
    expect(one.improvements?.[0]?.phrase).toBe('1 error menos')
    expect(view({ mostImproved: [] }).improvements).toEqual([])
    expect(view().noImprovement).toBe('Ninguna etiqueta ha bajado frente a 1–10 nov.')
  })

  it('drops verdicts and improvements without a comparison, and says why', () => {
    const uncompared = view(NO_TAG_COMPARISON)

    expect(uncompared.improvements).toBeNull()
    expect(uncompared.rows.every(({ verdict, before }) => !verdict && !before)).toBe(true)
    expect(uncompared.rows[0]?.label).toBe('Tiempos verbales: 5 errores. Ver sus registros')
    expect(uncompared.hint).toBe(
      'Aún no hay un periodo anterior para comparar. Toca una para ver sus registros.',
    )
  })

  it('invites to tap on mobile and to click on desktop', () => {
    expect(view().hint).toBe('Toca una para ver sus registros.')
    expect(view({}, true).hint).toBe('Haz clic en una para ver sus registros.')
  })

  it('praises a period without errors, keeping what has improved', () => {
    const clean = view(NO_ERRORS_NOW)

    expect(clean.state).toBe('noErrors')
    expect(clean.empty).toEqual({
      title: 'Ningún error en este periodo',
      detail: 'En 1–10 nov apuntaste 19.',
    })
    expect(clean.mostErrors).toEqual([])
    expect(clean.rows).toEqual([])
    expect(clean.improvements).toHaveLength(3)
  })

  it('says there are no errors when neither period has any', () => {
    const empty = view(NO_ERRORS_EITHER)

    expect(empty.state).toBe('noErrorsEither')
    expect(empty.empty).toEqual({ title: 'Sin errores en este periodo', detail: null })
    expect(empty.improvements).toBeNull()
    expect(view({ ...NO_ERRORS_EITHER, previousErrors: null }).state).toBe('noErrorsEither')
  })
})
