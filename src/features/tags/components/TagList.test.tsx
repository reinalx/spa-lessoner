import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { tagNamed } from '../testing/tagsHandlers'
import { TagList } from './TagList'

describe('TagList', () => {
  it('shows every tag as the same neutral chip', () => {
    render(<TagList tags={[tagNamed('Preposiciones'), tagNamed('Gramática')]} />)

    const items = within(screen.getByRole('list', { name: 'Etiquetas' })).getAllByRole('listitem')
    expect(items.map((item) => item.textContent)).toEqual(['Preposiciones', 'Gramática'])
    const preposiciones = screen.getByText('Preposiciones')
    const gramatica = screen.getByText('Gramática')
    expect(preposiciones.getAttribute('style')).toBeNull()
    expect(gramatica.getAttribute('style')).toBeNull()
    expect(preposiciones.className).toBe(gramatica.className)
  })

  it('shows nothing without tags', () => {
    render(<TagList tags={[]} />)

    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })
})
