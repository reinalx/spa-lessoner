import { cleanup, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mostUsed, tagNamed, tagsHandlers } from '@/features/tags'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { entriesHandlers, type CapturedRegistration } from '../testing/entriesHandlers'
import { InlineEntryForm } from './InlineEntryForm'

const SAVED = 'Guardada. Ya puedes apuntar la siguiente.'
const DRAFT_KEY = 'lessoner.entries.unsavedDraft.class-session'
const ADD_DETAILS = 'Añadir explicación y etiquetas'

const vocabulary = tagNamed('Vocabulario')

const original = () => screen.getByLabelText('Lo que dije')
const corrected = () => screen.getByLabelText('Cómo se dice')
const tagsGroup = () => screen.queryByRole('group', { name: 'Etiquetas' })

function renderForm() {
  const user = userEvent.setup()
  renderWithProviders(<InlineEntryForm hint="Se guarda en esta clase" />)
  return user
}

describe('InlineEntryForm with tags', () => {
  beforeEach(() => {
    server.use(tagsHandlers.list(mostUsed('Vocabulario')))
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('keeps the explanation and the tags folded behind one action', () => {
    renderForm()

    expect(screen.getByRole('button', { name: ADD_DETAILS })).toBeInTheDocument()
    expect(screen.queryByLabelText(/Explicación/)).not.toBeInTheDocument()
    expect(screen.queryByText('Etiquetas')).not.toBeInTheDocument()
  })

  it('unfolds the explanation and the tags together, with the focus on the explanation', async () => {
    const user = renderForm()

    await user.click(screen.getByRole('button', { name: ADD_DETAILS }))

    expect(screen.getByLabelText(/Explicación/)).toHaveFocus()
    expect(await screen.findByRole('group', { name: 'Etiquetas' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: ADD_DETAILS })).not.toBeInTheDocument()
  })

  it('sends the chosen tag', async () => {
    const registrations: CapturedRegistration[] = []
    server.use(entriesHandlers.registered((registration) => registrations.push(registration)))
    const user = renderForm()
    await user.type(original(), 'Everybody were happy.')
    await user.type(corrected(), 'Everybody was happy.')

    await user.click(screen.getByRole('button', { name: ADD_DETAILS }))
    await user.click(await screen.findByRole('button', { name: 'Vocabulario' }))
    await user.click(screen.getByRole('button', { name: /^Guardar/ }))

    await screen.findByText(SAVED)
    expect(registrations[0]?.body.tagIds).toEqual([vocabulary.id])
  })

  it('sends no tags when it is saved with the fold closed, and folds again after saving', async () => {
    const registrations: CapturedRegistration[] = []
    server.use(entriesHandlers.registered((registration) => registrations.push(registration)))
    const user = renderForm()
    await user.type(original(), 'Everybody were happy.')
    await user.type(corrected(), 'Everybody was happy.{Enter}')

    await screen.findByText(SAVED)
    expect(registrations[0]?.body).not.toHaveProperty('tagIds')

    await user.click(screen.getByRole('button', { name: ADD_DETAILS }))
    await user.click(await screen.findByRole('button', { name: 'Vocabulario' }))
    await user.type(original(), 'a')
    await user.type(corrected(), 'b{Enter}')

    await screen.findByText(SAVED)
    expect(tagsGroup()).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: ADD_DETAILS })).toBeInTheDocument()
  })

  it('keeps Enter in the corrected phrase as the way to save, with the tags open', async () => {
    const registrations: CapturedRegistration[] = []
    server.use(entriesHandlers.registered((registration) => registrations.push(registration)))
    const user = renderForm()
    await user.click(screen.getByRole('button', { name: ADD_DETAILS }))
    await user.click(await screen.findByRole('button', { name: 'Vocabulario' }))

    await user.type(original(), 'Everybody were happy.')
    await user.type(corrected(), 'Everybody was happy.{Enter}')

    await screen.findByText(SAVED)
    expect(registrations).toHaveLength(1)
  })

  it('recovers the draft with its tags, and the fold opens to show them', async () => {
    server.use(entriesHandlers.offline())
    const user = renderForm()
    await user.type(original(), 'Everybody were happy.')
    await user.type(corrected(), 'Everybody was happy.')
    await user.click(screen.getByRole('button', { name: ADD_DETAILS }))
    await user.click(await screen.findByRole('button', { name: 'Vocabulario' }))
    await user.click(screen.getByRole('button', { name: /^Guardar/ }))
    await screen.findByRole('alert')
    expect(localStorage.getItem(DRAFT_KEY)).toContain(vocabulary.id)
    cleanup()

    renderForm()

    expect(await screen.findByRole('button', { name: 'Vocabulario' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('removes a tag that no longer exists and says so', async () => {
    server.use(entriesHandlers.registerTagNotFound(vocabulary.id))
    const user = renderForm()
    await user.type(original(), 'Everybody were happy.')
    await user.type(corrected(), 'Everybody was happy.')
    await user.click(screen.getByRole('button', { name: ADD_DETAILS }))
    await user.click(await screen.findByRole('button', { name: 'Vocabulario' }))

    await user.click(screen.getByRole('button', { name: /^Guardar/ }))

    expect(
      await screen.findByText(/Alguna etiqueta ya no existe y se ha quitado/),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Vocabulario' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(original()).toHaveValue('Everybody were happy.')
  })
})
