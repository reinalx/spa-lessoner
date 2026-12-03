import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { tagNamed } from '@/features/tags'
import { entry } from '../testing/entriesHandlers'
import { EntryCard } from './EntryCard'

const at1835 = new Date(2026, 9, 13, 18, 35).toISOString()

describe('EntryCard', () => {
  it('shows an error with its time, what was said struck out and the corrected part marked', () => {
    render(
      <EntryCard
        entry={entry({
          originalText: 'She explained me the problem.',
          correctedText: 'She explained the problem to me.',
          occurredAt: at1835,
        })}
      />,
    )

    const card = screen.getByRole('article')
    expect(within(card).getByText('Error')).toBeInTheDocument()
    expect(within(card).getByRole('img', { name: 'Pendiente' })).toBeInTheDocument()
    expect(within(card).getByText('18:35')).toBeInTheDocument()
    expect(within(card).getByText('She explained me the problem.').tagName).toBe('DEL')
    expect(card.querySelector('mark')).toHaveTextContent('the problem to me')
  })

  it('shows an improvement with its badge and what was said in grey, not struck out', () => {
    render(
      <EntryCard
        entry={entry({ type: 'IMPROVEMENT', originalText: 'It is expected that the guys come.' })}
      />,
    )

    const card = screen.getByRole('article')
    expect(within(card).getByText('Mejora')).toBeInTheDocument()
    expect(within(card).getByText('It is expected that the guys come.').tagName).toBe('P')
    expect(card.querySelector('del')).toBeNull()
  })

  it('says what a pending entry lacks next to its Completar button', () => {
    render(<EntryCard entry={entry({ explanation: 'Third person' })} />)

    const card = screen.getByRole('article')
    expect(within(card).getByText('Faltan las etiquetas')).toBeInTheDocument()
    expect(within(card).getByRole('button', { name: 'Completar' })).toBeInTheDocument()
  })

  it('marks only the corrected word', () => {
    render(
      <EntryCard
        entry={entry({
          originalText: 'The bridge was build in 1990.',
          correctedText: 'The bridge was built in 1990.',
        })}
      />,
    )

    expect(screen.getByRole('article').querySelector('mark')).toHaveTextContent(/^built$/)
  })

  it('shows the explanation and is not pending when it has one', () => {
    render(
      <EntryCard entry={entry({ explanation: 'Age goes with the verb to be', pending: false })} />,
    )

    expect(screen.getByText('Age goes with the verb to be')).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Pendiente' })).not.toBeInTheDocument()
  })

  it('shows the explanation and the tag chip, with no Pendiente, when it has both', () => {
    render(
      <EntryCard
        entry={entry({
          explanation: 'Age goes with the verb to be',
          tags: [tagNamed('Gramática')],
          pending: false,
        })}
      />,
    )

    const card = screen.getByRole('article')
    const tags = within(card).getByRole('list', { name: 'Etiquetas' })
    expect(within(tags).getByText('Gramática').getAttribute('style')).toBeNull()
    const explanation = within(card).getByText('Age goes with the verb to be')
    expect(
      explanation.compareDocumentPosition(tags) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(within(card).queryByRole('img', { name: 'Pendiente' })).not.toBeInTheDocument()
  })

  it('shows every tag of the entry', () => {
    render(
      <EntryCard entry={entry({ tags: [tagNamed('Preposiciones'), tagNamed('Gramática')] })} />,
    )

    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Preposiciones',
      'Gramática',
    ])
  })

  it('has no list of tags when the entry has none', () => {
    render(<EntryCard entry={entry()} />)

    expect(screen.queryByRole('list', { name: 'Etiquetas' })).not.toBeInTheDocument()
  })

  it('does not mark anything when the corrected phrase has no changes', () => {
    render(<EntryCard entry={entry({ originalText: 'Fine.', correctedText: 'Fine.' })} />)

    expect(screen.getByRole('article').querySelector('mark')).toBeNull()
  })

  it('marks an entry logged after its class with the date and the time', () => {
    render(<EntryCard entry={entry({ occurredAt: at1835 })} loggedLate />)

    const card = screen.getByRole('article')
    expect(within(card).getByText('Apuntada después')).toBeInTheDocument()
    expect(within(card).getByText('mar 13 oct · 18:35')).toBeInTheDocument()
  })

  it('shows only the time and no mark when it is not logged late', () => {
    render(<EntryCard entry={entry({ occurredAt: at1835 })} />)

    const card = screen.getByRole('article')
    expect(within(card).queryByText('Apuntada después')).not.toBeInTheDocument()
    expect(within(card).getByText('18:35')).toBeInTheDocument()
  })
})
