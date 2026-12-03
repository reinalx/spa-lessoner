import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { emptyDraft, type EntryDraft } from '../model/entryDraft'
import { EntryPhraseFields } from './EntryPhraseFields'

const draft = { ...emptyDraft, originalText: 'I have 30 years', correctedText: 'I am 30 years old' }

function ControlledPhrases({ onSubmit }: { onSubmit: () => void }) {
  const [current, setCurrent] = useState<EntryDraft>(emptyDraft)
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <EntryPhraseFields
        draft={current}
        errors={{}}
        onChange={(field, value) => {
          setCurrent((previous) => ({ ...previous, [field]: value }))
        }}
      />
    </form>
  )
}

describe('EntryPhraseFields', () => {
  it('keeps the labels and messages of the form by default', () => {
    render(
      <EntryPhraseFields
        draft={draft}
        errors={{ correctedText: 'Escribe cómo se dice' }}
        onChange={vi.fn()}
      />,
    )

    expect(screen.getByLabelText('Cómo se dice')).toBeInvalid()
    expect(screen.getByText('Escribe cómo se dice')).toBeInTheDocument()
  })

  it('labels the corrected phrase and words the errors as asked', () => {
    render(
      <EntryPhraseFields
        draft={draft}
        errors={{ originalText: 'x', correctedText: 'y' }}
        onChange={vi.fn()}
        correctedLabel="Cómo sonaría más natural"
        messages={{
          originalText: 'Escribe lo que dijiste',
          correctedText: 'Escribe la forma correcta',
        }}
      />,
    )

    expect(screen.getByLabelText('Cómo sonaría más natural')).toBeInTheDocument()
    expect(screen.getByText('Escribe lo que dijiste')).toBeInTheDocument()
    expect(screen.getByText('Escribe la forma correcta')).toBeInTheDocument()
  })

  it('does not let Enter submit from the corrected phrase when asked', async () => {
    const onSubmit = vi.fn((event: React.SubmitEvent) => {
      event.preventDefault()
    })
    render(
      <form onSubmit={onSubmit}>
        <EntryPhraseFields draft={draft} errors={{}} onChange={vi.fn()} submitOnEnter={false} />
        <button type="submit">Enviar</button>
      </form>,
    )

    await userEvent.type(screen.getByLabelText('Cómo se dice'), '{Enter}')

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('still submits with Enter from the corrected phrase by default', async () => {
    const onSubmit = vi.fn((event: React.SubmitEvent) => {
      event.preventDefault()
    })
    render(
      <form onSubmit={onSubmit}>
        <EntryPhraseFields draft={draft} errors={{}} onChange={vi.fn()} />
        <button type="submit">Enviar</button>
      </form>,
    )

    await userEvent.type(screen.getByLabelText('Cómo se dice'), '{Enter}')

    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('writes the phrases in one-line fields that grow with the text', () => {
    render(<EntryPhraseFields draft={draft} errors={{}} onChange={vi.fn()} />)

    for (const name of ['Lo que dije', 'Cómo se dice']) {
      const field = screen.getByRole('textbox', { name })
      expect(field.tagName).toBe('TEXTAREA')
      expect(field).toHaveAttribute('rows', '1')
    }
  })

  it('moves to the corrected phrase with Enter, without a line break or a submit', async () => {
    const onSubmit = vi.fn()
    render(<ControlledPhrases onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Lo que dije'), 'I have 30 years{Enter}')

    expect(screen.getByLabelText('Lo que dije')).toHaveValue('I have 30 years')
    expect(screen.getByLabelText('Cómo se dice')).toHaveFocus()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('saves with Enter in the corrected phrase, without a line break', async () => {
    const onSubmit = vi.fn()
    render(<ControlledPhrases onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Cómo se dice'), 'I am 30 years old{Enter}')

    expect(screen.getByLabelText('Cómo se dice')).toHaveValue('I am 30 years old')
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('turns the line breaks of a pasted text into spaces', async () => {
    const user = userEvent.setup()
    render(<ControlledPhrases onSubmit={vi.fn()} />)

    await user.click(screen.getByLabelText('Lo que dije'))
    await user.paste('She explained me \n  the problem\r\nyesterday')

    expect(screen.getByLabelText('Lo que dije')).toHaveValue(
      'She explained me the problem yesterday',
    )
  })
})
