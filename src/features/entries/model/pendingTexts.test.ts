import { describe, expect, it } from 'vitest'
import { tagNamed } from '@/features/tags'
import {
  missingColumn,
  missingShort,
  pendingBanner,
  pendingChip,
  pendingSubtitle,
  pendingTabLabel,
} from './pendingTexts'

describe('pendingTexts', () => {
  it('words the navigation chip and the accessible tab name', () => {
    expect([0, 1, 3].map(pendingChip)).toEqual(['Al día', '1 pendiente', '3 pendientes'])
    expect([1, 3].map(pendingTabLabel)).toEqual([', 1 pendiente', ', 3 pendientes'])
  })

  it('words the banner and the subtitle in singular and plural', () => {
    expect(pendingBanner(1)).toEqual({
      title: '1 entrada pendiente',
      text: 'Le falta la explicación o las etiquetas',
    })
    expect(pendingBanner(3)).toEqual({
      title: '3 entradas pendientes',
      text: 'Les falta la explicación o las etiquetas',
    })
    expect(pendingSubtitle(1)).toBe('1 entrada por completar, las más antiguas primero')
    expect(pendingSubtitle(3)).toBe('3 entradas por completar, las más antiguas primero')
  })

  it('says what is missing, counting a blank explanation as missing', () => {
    const tags = [tagNamed('Gramática')]
    const none = { explanation: '  ', tags: [] }
    const noTags = { explanation: 'Why', tags: [] }
    const noExplanation = { explanation: null, tags }

    expect([none, noExplanation, noTags].map(missingShort)).toEqual([
      'Faltan explicación y etiquetas',
      'Falta la explicación',
      'Faltan las etiquetas',
    ])
    expect([none, noExplanation, noTags].map(missingColumn)).toEqual([
      'Explicación y etiquetas',
      'Explicación',
      'Etiquetas',
    ])
  })
})
