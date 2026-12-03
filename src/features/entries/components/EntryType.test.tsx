import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setViewport } from '@/shared/test/matchMedia'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { tagsHandlers } from '@/features/tags'
import {
  entriesHandlers,
  entry,
  type CapturedEdit,
  type CapturedRegistration,
} from '../testing/entriesHandlers'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { AddEntryButton } from './AddEntryButton'
import { EditEntryButton } from './EditEntryButton'
import { InlineEntryForm } from './InlineEntryForm'

const HINT = 'Era correcta, pero se puede decir de forma más natural.'
const SAVED = 'Guardada. Ya puedes apuntar la siguiente.'
const SAID = 'It is expected that the guys will come this afternoon'
const BETTER = 'The guys are expected to come this afternoon'

const original = () => screen.getByLabelText('Lo que dije')
const mejora = () => screen.getByRole('radio', { name: 'Mejora' })
const error = () => screen.getByRole('radio', { name: 'Error' })

function captureRegistrations() {
  const registrations: CapturedRegistration[] = []
  server.use(entriesHandlers.registered((registration) => registrations.push(registration)))
  return registrations
}

const classField: ClassFieldSlot = () => <p>Sin clase</p>

function dialogHeader() {
  const header = screen.getByRole('dialog').querySelector('header')
  if (!header) throw new Error('The dialog has no header')
  return header
}

function expectInOrder(...elements: HTMLElement[]) {
  elements.reduce((previous, element) => {
    expect(
      previous.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    return element
  })
}

async function openNewEntry(renderClassField?: ClassFieldSlot) {
  const user = userEvent.setup()
  renderWithProviders(<AddEntryButton renderClassField={renderClassField} />)
  await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))
  return user
}

beforeEach(() => {
  server.use(tagsHandlers.list())
})

afterEach(() => {
  localStorage.clear()
})

describe('the type in the new entry sheet on a phone', () => {
  it('puts the selector under the phrases and above the class', async () => {
    await openNewEntry(classField)

    expectInOrder(
      screen.getByLabelText('Lo que dije'),
      screen.getByLabelText('Cómo se dice'),
      screen.getByRole('radiogroup', { name: 'Tipo de entrada' }),
      screen.getByText('Sin clase'),
    )
  })

  it('keeps the improvement hint right under the selector', async () => {
    const user = await openNewEntry(classField)

    await user.click(mejora())

    expectInOrder(
      screen.getByRole('radiogroup'),
      screen.getByText(HINT),
      screen.getByText('Sin clase'),
    )
  })

  it('starts as an error, above the class, with the usual second field', async () => {
    await openNewEntry()

    expect(error()).toBeChecked()
    expect(screen.queryByText(HINT)).not.toBeInTheDocument()
    expect(screen.getByLabelText('Cómo se dice')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeInTheDocument()
  })

  it('explains an improvement and renames the second field without losing what was written', async () => {
    const user = await openNewEntry()
    await user.type(original(), SAID)

    await user.click(mejora())

    expect(screen.getByText(HINT)).toBeInTheDocument()
    expect(screen.getByLabelText('Cómo sonaría más natural')).toBeInTheDocument()
    await user.click(error())
    expect(original()).toHaveValue(SAID)
    expect(screen.queryByText(HINT)).not.toBeInTheDocument()
  })

  it('asks for the improved phrase like for the correction of an error', async () => {
    const user = await openNewEntry()
    await user.click(mejora())

    await user.type(original(), SAID)
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText('Escribe cómo se dice')).toBeInTheDocument()
  })

  it('registers an improvement and goes back to error afterwards', async () => {
    const registrations = captureRegistrations()
    const user = await openNewEntry()
    await user.click(mejora())
    await user.type(original(), SAID)
    await user.type(screen.getByLabelText('Cómo sonaría más natural'), BETTER)

    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText(SAVED)).toBeInTheDocument()
    expect(registrations[0]?.body).toEqual({
      type: 'IMPROVEMENT',
      originalText: SAID,
      correctedText: BETTER,
    })
    expect(error()).toBeChecked()
    expect(screen.getByLabelText('Cómo se dice')).toBeInTheDocument()
  })

  it('keeps the type of an unsaved draft', async () => {
    const user = await openNewEntry()
    await user.click(mejora())
    await user.type(original(), SAID)
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await screen.findByText('Escribe cómo se dice')

    await user.click(screen.getByRole('button', { name: 'Cerrar' }))
    await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))

    expect(mejora()).toBeChecked()
  })
})

describe('the type in the new entry dialog on a desktop', () => {
  beforeEach(() => {
    setViewport('desktop')
  })

  it('keeps only the title and Cerrar in the header, with the class first and the selector beside it', async () => {
    await openNewEntry(classField)

    const dialog = screen.getByRole('dialog', { name: 'Nueva entrada' })
    const header = dialogHeader()
    expect(within(header).getByRole('button', { name: 'Cerrar' })).toHaveAttribute(
      'title',
      'Cerrar (Esc)',
    )
    expect(within(header).queryByRole('radiogroup')).not.toBeInTheDocument()
    expect(error()).toBeChecked()
    expectInOrder(
      screen.getByLabelText('Lo que dije'),
      screen.getByLabelText('Cómo se dice'),
      screen.getByText('Sin clase'),
      screen.getByRole('radiogroup', { name: 'Tipo de entrada' }),
      within(dialog).getByRole('button', { name: 'Añadir explicación y etiquetas' }),
    )
  })

  it('shows Cancelar and Guardar at the foot with no key drawn', async () => {
    await openNewEntry()

    const dialog = screen.getByRole('dialog', { name: 'Nueva entrada' })
    const save = within(dialog).getByRole('button', { name: 'Guardar' })
    expect(within(dialog).getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
    expect(save).toHaveAttribute('title', 'Guardar (Enter)')
    expect(save.closest('footer')).not.toBeNull()
    expect(dialog.querySelector('kbd')).toBeNull()
  })

  it('shows the hint under the header with an improvement', async () => {
    const user = await openNewEntry()

    await user.click(mejora())

    expect(screen.getByText(HINT)).toBeInTheDocument()
    expect(screen.getByLabelText('Cómo sonaría más natural')).toBeInTheDocument()
  })

  it.each([
    ['Cancelar', () => userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))],
    [
      'Escape',
      () => fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true })),
    ],
  ])('closes with %s', async (_way, close) => {
    await openNewEntry()

    await close()

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('unfolds the explanation and the tags', async () => {
    const user = await openNewEntry()

    await user.click(screen.getByRole('button', { name: 'Añadir explicación y etiquetas' }))

    expect(screen.getByLabelText('Explicación (opcional)')).toBeInTheDocument()
  })

  it('saves an improvement with Enter in the second field', async () => {
    const registrations = captureRegistrations()
    const user = await openNewEntry()
    await user.click(mejora())
    await user.type(original(), SAID)

    await user.type(screen.getByLabelText('Cómo sonaría más natural'), `${BETTER}{Enter}`)

    expect(await screen.findByText(SAVED)).toBeInTheDocument()
    expect(registrations[0]?.body.type).toBe('IMPROVEMENT')
  })
})

describe('the type in the fixed form of the class', () => {
  it('sits next to the title and goes back to error after saving', async () => {
    setViewport('desktop')
    const registrations = captureRegistrations()
    const user = userEvent.setup()
    renderWithProviders(<InlineEntryForm hint="Se guarda en esta clase" />)
    expect(error()).toBeChecked()

    await user.click(mejora())
    await user.type(original(), `${SAID}{Enter}`)
    await user.type(screen.getByLabelText('Cómo sonaría más natural'), `${BETTER}{Enter}`)

    expect(await screen.findByText(SAVED)).toBeInTheDocument()
    expect(registrations[0]?.body.type).toBe('IMPROVEMENT')
    expect(error()).toBeChecked()
    expect(screen.queryByText(HINT)).not.toBeInTheDocument()
  })
})

describe('the type when editing', () => {
  const saved = entry({
    originalText: SAID,
    correctedText: BETTER,
    explanation: 'Why',
    pending: false,
  })

  async function openEdit(target = saved) {
    const user = userEvent.setup()
    renderWithProviders(<EditEntryButton entry={target} variant="edit" />)
    await user.click(screen.getByRole('button', { name: 'Editar entrada' }))
    return user
  }

  it('changes an error to an improvement sending only the type', async () => {
    const edits: CapturedEdit[] = []
    server.use(entriesHandlers.edited(saved, (edit) => edits.push(edit)))
    const user = await openEdit()

    await user.click(mejora())
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(await screen.findByText('Cambios guardados.')).toBeInTheDocument()
    expect(edits[0]?.body).toEqual({ type: 'IMPROVEMENT' })
  })

  it('opens an improvement with its type, hint and second field', async () => {
    await openEdit({ ...saved, type: 'IMPROVEMENT' })

    expect(mejora()).toBeChecked()
    expect(screen.getByText(HINT)).toBeInTheDocument()
    expect(screen.getByLabelText('Cómo sonaría más natural')).toBeInTheDocument()
  })

  it('puts the selector under the phrases on a desktop, with Cerrar in the header', async () => {
    setViewport('desktop')
    await openEdit()

    const header = dialogHeader()
    expect(within(header).getByRole('button', { name: 'Cerrar' })).toBeInTheDocument()
    expect(within(header).queryByRole('radiogroup')).not.toBeInTheDocument()
    expect(error()).toBeChecked()
    expectInOrder(screen.getByLabelText('Cómo se dice'), screen.getByRole('radiogroup'))
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
  })
})
