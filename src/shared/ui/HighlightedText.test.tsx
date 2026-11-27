import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Chip } from './Chip'
import { HighlightedText } from './HighlightedText'

function marks(container: HTMLElement) {
  return Array.from(container.querySelectorAll('mark'), (mark) => mark.textContent)
}

describe('HighlightedText', () => {
  it('wraps each range in a mark with its exact text', () => {
    const { container } = render(
      <HighlightedText
        text="It is expected that they are expected."
        ranges={[
          { start: 29, end: 37 },
          { start: 6, end: 14 },
        ]}
      />,
    )

    expect(marks(container)).toEqual(['expected', 'expected'])
    expect(container).toHaveTextContent('It is expected that they are expected.')
  })

  it('ignores ranges outside the text and trims those that go beyond it', () => {
    const { container } = render(
      <HighlightedText
        text="Short"
        ranges={[
          { start: 10, end: 14 },
          { start: 3, end: 20 },
          { start: 2, end: 2 },
        ]}
      />,
    )

    expect(marks(container)).toEqual(['rt'])
  })

  it('shows the text without marks when there are no ranges', () => {
    const { container } = render(<HighlightedText text="Nothing to see" />)

    expect(marks(container)).toEqual([])
    expect(container).toHaveTextContent('Nothing to see')
  })
})

describe('Chip', () => {
  it('still shows a plain string', () => {
    const { container } = render(<Chip label="Gramática" />)

    expect(container).toHaveTextContent('Gramática')
  })

  it('accepts highlighted content', () => {
    const { container } = render(
      <Chip label={<HighlightedText text="Preposiciones" ranges={[{ start: 0, end: 5 }]} />} />,
    )

    expect(marks(container)).toEqual(['Prepo'])
  })
})
