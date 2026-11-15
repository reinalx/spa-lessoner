import { describe, expect, it } from 'vitest'
import { entry } from '@/features/entries'
import { finishPrompt } from './finishPrompt'

const startedAt = new Date(2026, 9, 13, 15, 10).toISOString()
const now = new Date(2026, 9, 13, 18, 30).getTime()

const entries = (total: number, pending: number) =>
  Array.from({ length: total }, (_, index) => entry({ pending: index < pending }))

const prompt = (list: ReturnType<typeof entries> | undefined, forgotten = false) =>
  finishPrompt({ startedAt, entries: list, now, forgotten })

describe('finishPrompt', () => {
  it('counts the entries and the pending ones', () => {
    expect(prompt(entries(6, 2))).toBe(
      'Has apuntado 6 entradas; 2 están pendientes de completar. Podrás completarlas después.',
    )
  })

  it('uses the singular for one pending entry', () => {
    expect(prompt(entries(6, 1))).toBe(
      'Has apuntado 6 entradas; 1 está pendiente de completar. Podrás completarla después.',
    )
  })

  it('uses the singular for a single entry', () => {
    expect(prompt(entries(1, 1))).toBe(
      'Has apuntado 1 entrada; 1 está pendiente de completar. Podrás completarla después.',
    )
    expect(prompt(entries(1, 0))).toBe('Has apuntado 1 entrada, completa.')
  })

  it('says everything is complete when nothing is pending', () => {
    expect(prompt(entries(6, 0))).toBe('Has apuntado 6 entradas, todas completas.')
  })

  it('says that a class without entries counts as a class without mistakes', () => {
    expect(prompt([])).toBe('No has apuntado nada. Contará como una clase sin errores.')
  })

  it('falls back to a generic text while the entries are unknown', () => {
    expect(prompt(undefined)).toBe('Podrás completar después lo que haya quedado pendiente.')
  })

  it('warns about the duration of a class that was left open', () => {
    expect(prompt(entries(3, 1), true)).toBe(
      'Empezó a las 15:10 y has apuntado 3 entradas. Terminará ahora, a las 18:30, así que durará 3 h 20 min.',
    )
  })

  it('names the day of a class that began yesterday', () => {
    const yesterday = new Date(2026, 9, 12, 21, 0).toISOString()

    expect(
      finishPrompt({ startedAt: yesterday, entries: entries(0, 0), now, forgotten: true }),
    ).toBe(
      'Empezó ayer a las 21:00 y no has apuntado nada. Terminará ahora, a las 18:30, así que durará 21 h 30 min.',
    )
  })

  it('leaves the entries out of the warning while they are unknown', () => {
    expect(prompt(undefined, true)).toBe(
      'Empezó a las 15:10. Terminará ahora, a las 18:30, así que durará 3 h 20 min.',
    )
  })
})
