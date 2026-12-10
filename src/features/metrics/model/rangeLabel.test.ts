import { describe, expect, it } from 'vitest'
import { rangeLabel } from './rangeLabel'

const TODAY = '2026-12-10'

describe('rangeLabel', () => {
  it.each([
    ['2026-12-01', '2026-12-10', '1–10 dic'],
    ['2026-11-30', '2026-12-03', '30 nov – 3 dic'],
    ['2026-09-10', '2026-12-10', '10 sep – 10 dic'],
    ['2026-06-10', '2026-09-09', '10 jun – 9 sep'],
    ['2025-01-01', '2025-12-10', '1 ene – 10 dic 2025'],
    ['2025-11-01', '2025-11-10', '1–10 nov 2025'],
    ['2025-12-20', '2026-01-05', '20 dic 2025 – 5 ene'],
    ['2024-12-20', '2025-01-05', '20 dic 2024 – 5 ene 2025'],
    ['2026-12-07', '2026-12-07', '7 dic'],
  ])('writes %s to %s as «%s»', (from, to, label) => {
    expect(rangeLabel({ from, to }, TODAY)).toBe(label)
  })
})
