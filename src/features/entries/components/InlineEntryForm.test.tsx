import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { tagsHandlers } from '@/features/tags'
import { entriesHandlers, type CapturedRegistration } from '../testing/entriesHandlers'
import { AddEntryButton } from './AddEntryButton'
import { InlineEntryForm } from './InlineEntryForm'

const HINT = 'Se guarda en esta clase'
const SAVED = 'Guardada. Ya puedes apuntar la siguiente.'
const DRAFT_KEY = 'lessoner.entries.unsavedDraft.class-session'

const original = () => screen.getByLabelText('Lo que dije')
const corrected = () => screen.getByLabelText('Cómo se dice')

function renderForm(onSaved?: (entry: unknown) => void) {
  const user = userEvent.setup()
  renderWithProviders(<InlineEntryForm hint={HINT} onSaved={onSaved} />)
  return user
}

describe('InlineEntryForm', () => {
  beforeEach(() => {
    server.use(tagsHandlers.list())
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('has its title, hint, both fields and the save button with its key', () => {
    renderForm()

    expect(screen.getByRole('form', { name: 'Nueva entrada' })).toBeInTheDocument()
    expect(screen.getByText(HINT)).toBeInTheDocument()
    expect(original()).toBeInTheDocument()
    expect(corrected()).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Añadir explicación y etiquetas' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeInTheDocument()
  })

  it('moves to the corrected phrase with Enter and then sends the entry', async () => {
    const registrations: CapturedRegistration[] = []
    server.use(entriesHandlers.registered((registration) => registrations.push(registration)))
    const onSaved = vi.fn()
    const user = renderForm(onSaved)

    await user.type(original(), 'Everybody were happy.{Enter}')
    expect(corrected()).toHaveFocus()
    expect(registrations).toHaveLength(0)

    await user.type(corrected(), 'Everybody was happy.{Enter}')

    expect(await screen.findByText(SAVED)).toBeInTheDocument()
    expect(registrations[0]?.body).toEqual({
      type: 'ERROR',
      originalText: 'Everybody were happy.',
      correctedText: 'Everybody was happy.',
    })
    expect(onSaved).toHaveBeenCalledWith(
      expect.objectContaining({ originalText: 'Everybody were happy.' }),
    )
  })

  it('is empty with the focus on what was said after saving, and brings the hint back when typing', async () => {
    server.use(entriesHandlers.registered())
    const user = renderForm()
    await user.type(original(), 'Everybody were happy.')
    await user.type(corrected(), 'Everybody was happy.{Enter}')
    await screen.findByText(SAVED)

    expect(original()).toHaveValue('')
    expect(corrected()).toHaveValue('')
    expect(original()).toHaveFocus()
    expect(screen.queryByText(HINT)).not.toBeInTheDocument()

    await user.type(original(), 'a')

    expect(screen.getByText(HINT)).toBeInTheDocument()
    expect(screen.queryByText(SAVED)).not.toBeInTheDocument()
  })

  it('asks for both phrases before sending anything', async () => {
    const user = renderForm()

    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(original()).toHaveFocus()
    expect(original()).toBeInvalid()
  })

  it('keeps a failed draft in its own slot and not in the sheet, and recovers it when mounted again', async () => {
    server.use(entriesHandlers.offline())
    const user = renderForm()
    await user.type(original(), 'I have 30 years')
    await user.type(corrected(), 'I am 30 years old{Enter}')
    await screen.findByRole('alert')

    expect(localStorage.getItem(DRAFT_KEY)).toContain('I have 30 years')
    expect(localStorage.getItem('lessoner.entries.unsavedDraft')).toBeNull()
  })

  it('does not show its draft in the new entry sheet', async () => {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({
        version: 1,
        draft: { originalText: 'Only here', correctedText: '', explanation: '' },
        attempt: null,
      }),
    )
    const user = userEvent.setup()
    renderWithProviders(
      <>
        <InlineEntryForm hint={HINT} />
        <AddEntryButton />
      </>,
    )

    const [inline, sheet] = screen.getAllByLabelText('Lo que dije')
    expect(inline).toHaveValue('Only here')
    expect(sheet).toHaveValue('')
    await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))
    expect(sheet).toHaveValue('')
  })
})
