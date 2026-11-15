import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { tagNamed } from '../testing/tagsHandlers'
import { TagList } from './TagList'

describe('TagList', () => {
  it('shows a chip with the color of each tag', () => {
    render(<TagList tags={[tagNamed('Preposiciones'), tagNamed('Gramática')]} />)

    const items = within(screen.getByRole('list', { name: 'Etiquetas' })).getAllByRole('listitem')
    expect(items.map((item) => item.textContent)).toEqual(['Preposiciones', 'Gramática'])
    expect(screen.getByText('Preposiciones')).toHaveStyle({
      background: '#ffedd5',
      color: '#9a3412',
    })
  })

  it('paints a color the app does not know as neutral, with its name', () => {
    const unknown = { ...tagNamed('Gramática'), color: 'MAGENTA' } as never

    render(<TagList tags={[unknown]} />)

    expect(screen.getByText('Gramática')).toHaveStyle({
      background: 'var(--color-paper)',
      color: 'var(--color-ink)',
    })
  })

  it('shows nothing without tags', () => {
    render(<TagList tags={[]} />)

    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })
})
