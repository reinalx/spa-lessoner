import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { emptyDraft } from '../model/entryDraft'
import { EntryPhraseFields } from './EntryPhraseFields'

const draft = { ...emptyDraft, originalText: 'I have 30 years', correctedText: 'I am 30 years old' }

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
})
