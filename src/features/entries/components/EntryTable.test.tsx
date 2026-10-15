import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { tagNamed } from '@/features/tags'
import { entry } from '../testing/entriesHandlers'
import { EntryTable } from './EntryTable'

const first = entry({
  originalText: 'I have 30 years.',
  correctedText: 'I am 30 years old.',
  occurredAt: new Date(2026, 9, 13, 18, 6).toISOString(),
})
const second = entry({
  originalText: 'We arrived to Madrid at night.',
  correctedText: 'We arrived in Madrid at night.',
  explanation: 'Arrive in a city',
  pending: false,
})

describe('EntryTable', () => {
  it('has the six columns inside a box that scrolls sideways', () => {
    render(<EntryTable entries={[first]} />)

    expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
      'Hora',
      'Tipo',
      'Lo que dije',
      'Cómo se dice',
      'Etiquetas',
      'Acciones',
    ])
    expect(screen.getByRole('region', { name: 'Entradas' })).toBeInTheDocument()
  })

  it('shows the row of an entry', () => {
    render(<EntryTable entries={[first]} />)

    const row = screen.getAllByRole('row')[1]
    if (!row) throw new Error('The table has no rows')
    expect(within(row).getByText('18:06')).toBeInTheDocument()
    expect(within(row).getByText('Error')).toBeInTheDocument()
    expect(within(row).getByText('I have 30 years.').tagName).toBe('DEL')
    expect(row.querySelector('mark')).toHaveTextContent('am 30 years old')
    expect(within(row).getByText('Pendiente')).toBeInTheDocument()
  })

  it('shows the chip of each tag in the tags column, and Pendiente after them', () => {
    const tagged = entry({
      originalText: 'I have 30 years.',
      correctedText: 'I am 30 years old.',
      tags: [tagNamed('Gramática'), tagNamed('Vocabulario')],
      occurredAt: new Date(2026, 9, 13, 18, 6).toISOString(),
    })
    render(<EntryTable entries={[tagged]} />)

    const row = screen.getAllByRole('row')[1]
    if (!row) throw new Error('The table has no rows')
    const cell = within(row).getByRole('list', { name: 'Etiquetas' }).closest('td')
    expect(cell).toHaveTextContent(/^GramáticaVocabularioPendiente/)
    expect(within(row).getByText('Gramática')).toHaveStyle({ color: '#3730a3' })
  })

  it('shows Pendiente only on the entries that need it', () => {
    render(<EntryTable entries={[first, second]} />)

    expect(screen.getAllByText('Pendiente')).toHaveLength(1)
  })

  it('highlights the rows it is told to', () => {
    render(<EntryTable entries={[first, second]} highlightedIds={new Set([second.id])} />)

    const [, firstRow, secondRow] = screen.getAllByRole('row')
    expect(firstRow?.className).not.toMatch(/highlighted/)
    expect(secondRow?.className).toMatch(/highlighted/)
  })

  it('marks only the entries the caller says were logged late', () => {
    render(
      <EntryTable entries={[first, second]} isLoggedLate={(candidate) => candidate === first} />,
    )

    const late = screen.getByRole('row', { name: /I have 30 years/ })
    const other = screen.getByRole('row', { name: /We arrived to Madrid/ })
    expect(within(late).getByText('Apuntada después')).toBeInTheDocument()
    expect(within(late).getByText('mar 13 oct · 18:06')).toBeInTheDocument()
    expect(within(other).queryByText('Apuntada después')).not.toBeInTheDocument()
  })
})
