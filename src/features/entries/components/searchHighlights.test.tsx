import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TagList, tagNamed } from '@/features/tags'
import { renderWithProviders } from '@/shared/test/render'
import type { EntryHighlight } from '../api/entriesApi'
import { entry } from '../testing/entriesHandlers'
import { CorrectedPhrase } from './CorrectedPhrase'
import { EntryLogCard } from './EntryLogCard'
import { EntryLogTable } from './EntryLogTable'

const grammar = tagNamed('Gramática')
const prepositions = tagNamed('Preposiciones')

const expected = entry({
  originalText: 'It is expected that the guys will come.',
  correctedText: 'The guys are expected to come.',
  explanation: 'Use "be expected to" for what people think will happen.',
  tags: [grammar, prepositions],
})

const highlight: EntryHighlight = {
  entryId: expected.id,
  originalText: [{ start: 6, end: 14 }],
  correctedText: [{ start: 13, end: 21 }],
  explanation: [{ start: 8, end: 16 }],
  tags: [{ tagId: prepositions.id, ranges: [{ start: 0, end: 5 }] }],
}

function marks(container: HTMLElement) {
  return Array.from(container.querySelectorAll('mark[class*="match"]'), (mark) => mark.textContent)
}

describe('CorrectedPhrase with ranges', () => {
  it('underlines inside the yellow marker without changing it', () => {
    const phrase = (ranges?: { start: number; end: number }[]) =>
      render(
        <CorrectedPhrase
          original="It is expected that the guys will come."
          corrected="The guys are expected to come."
          ranges={ranges}
        />,
      ).container
    const plain = phrase().querySelector('mark')?.textContent
    const highlighted = phrase([{ start: 13, end: 21 }])

    expect(highlighted.querySelector('mark:has(mark)')?.textContent).toBe(plain)
    expect(plain).toContain('The guys are expected to')
    expect(marks(highlighted)).toEqual(['expected'])
  })

  it('splits a range that crosses the border of the marker', () => {
    const { container } = render(
      <CorrectedPhrase
        original="I go home"
        corrected="I went home"
        ranges={[{ start: 0, end: 4 }]}
      />,
    )

    expect(marks(container)).toEqual(['I ', 'we'])
    expect(container.querySelector('mark:has(mark)')).toHaveTextContent('went')
  })
})

describe('TagList with highlights', () => {
  it('underlines only the matching tag', () => {
    render(
      <TagList
        tags={[grammar, prepositions]}
        highlights={new Map([[prepositions.id, [{ start: 0, end: 5 }]]])}
      />,
    )

    const [first, second] = screen.getAllByRole('listitem')
    expect(first?.querySelector('mark')).toBeNull()
    expect(second?.querySelector('mark')).toHaveTextContent(/^Prepo$/)
  })
})

describe('EntryLogCard with a highlight', () => {
  it('underlines the original, the correct form, the explanation and the tag', () => {
    renderWithProviders(<EntryLogCard entry={expected} highlight={highlight} />)
    const card = screen.getByRole('article')

    expect(card.querySelector('del mark')).toHaveTextContent(/^expected$/)
    expect(marks(card)).toEqual(['expected', 'expected', 'expected', 'Prepo'])
    expect(within(card).getByRole('link')).toHaveAccessibleName(
      'Ver el detalle: The guys are expected to come.',
    )
  })

  it('shows no underline without a highlight', () => {
    renderWithProviders(<EntryLogCard entry={expected} />)

    expect(marks(document.body)).toEqual([])
  })

  it('shows no underline when only the class matched', () => {
    const empty = { ...highlight, originalText: [], correctedText: [], explanation: [], tags: [] }
    renderWithProviders(<EntryLogCard entry={expected} highlight={empty} />)

    expect(marks(document.body)).toEqual([])
  })
})

describe('EntryLogTable with highlights', () => {
  it('underlines the matches of each row', () => {
    renderWithProviders(
      <EntryLogTable
        entries={[expected, entry()]}
        now={new Date()}
        highlights={new Map([[expected.id, highlight]])}
      />,
    )
    const [, first, second] = screen.getAllByRole('row')

    expect(marks(first as HTMLElement)).toEqual(['expected', 'expected', 'expected', 'Prepo'])
    expect(marks(second as HTMLElement)).toEqual([])
  })
})
