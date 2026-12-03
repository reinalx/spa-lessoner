import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AddEntryButton, entriesHandlers, type CapturedRegistration } from '@/features/entries'
import { tagsHandlers } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import {
  classSessionHandlers,
  classSessionOverview,
  classSession,
} from '../testing/classSessionHandlers'
import { classSessionFieldSlot } from './classSessionFieldSlot'

const at = (month: number, day: number, hours: number, minutes: number) =>
  new Date(2026, month, day, hours, minutes).toISOString()

const sarah = classSession({
  id: 'sarah',
  title: 'Clase con Sarah',
  startedAt: at(9, 13, 18, 0),
  endedAt: at(9, 13, 19, 5),
})
const thursday = classSession({
  id: 'thursday',
  startedAt: at(9, 8, 19, 30),
  endedAt: at(9, 8, 20, 28),
})
const september = classSession({
  id: 'september',
  title: 'Clase de repaso',
  startedAt: at(8, 25, 17, 0),
  endedAt: at(8, 25, 18, 0),
})
const past = [sarah, thursday, september].map((session) => classSessionOverview({ session }))
const inProgress = classSession({ id: 'running', title: 'Clase en curso', endedAt: null })

const THURSDAY = 'Clase del jue 8 oct'

async function openSheet() {
  const user = userEvent.setup()
  renderWithProviders(<AddEntryButton renderClassField={classSessionFieldSlot} />)
  await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))
  return { user, dialog: screen.getByRole('dialog', { name: 'Nueva entrada' }) }
}

async function save(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Lo que dije'), 'I have 30 years')
  await user.type(screen.getByLabelText('Cómo se dice'), 'I am 30 years old')
  await user.click(screen.getByRole('button', { name: /Guardar|Reintentar/ }))
}

const change = () => screen.findByRole('button', { name: /^Cambiar la clase/ })

async function choose(user: ReturnType<typeof userEvent.setup>, name: string | RegExp) {
  await user.click(await change())
  await user.click(await screen.findByRole('option', { name }))
}

function capture() {
  const registrations: CapturedRegistration[] = []
  return { registrations, onRequest: (r: CapturedRegistration) => registrations.push(r) }
}

describe.each([
  ['mobile', 'mobile'],
  ['desktop', 'desktop'],
] as const)('Class field of the new entry (%s)', (_name, viewport) => {
  const newClass = viewport === 'mobile' ? ['Empezar una clase ahora'] : []
  beforeEach(() => {
    setViewport(viewport)
    server.use(tagsHandlers.list(), classSessionHandlers.none(), classSessionHandlers.list(past))
  })

  afterEach(() => {
    localStorage.clear()
    vi.useRealTimers()
  })

  describe('without a class in progress', () => {
    it('proposes no class and sends the entry without classSession', async () => {
      const { registrations, onRequest } = capture()
      server.use(entriesHandlers.registered(onRequest))
      const { user, dialog } = await openSheet()

      expect(await within(dialog).findByText('Sin clase')).toBeInTheDocument()
      expect(within(dialog).queryByText(/No se agrupa/)).not.toBeInTheDocument()
      expect(await change()).toBeEnabled()
      await save(user)

      await screen.findByText('Guardada. Ya puedes apuntar la siguiente.')
      expect(registrations[0]?.body).not.toHaveProperty('classSession')
    })

    it('shows the classes of the owner by month, with their date and slot', async () => {
      const { user } = await openSheet()

      await user.click(await change())

      const list = await screen.findByRole('listbox', { name: '¿De qué clase es?' })
      expect(
        within(list)
          .getAllByRole('option')
          .map((option) => option.textContent),
      ).toEqual([
        ...newClass,
        'Sin clase',
        'Clase con Sarahmar 13 oct · 18:00–19:05',
        `${THURSDAY}jue 8 oct · 19:30–20:28`,
        'Clase de repasovie 25 sept · 17:00–18:00',
      ])
      expect(within(list).getByRole('group', { name: 'Octubre 2026' })).toBeInTheDocument()
      expect(within(list).getByRole('group', { name: 'Septiembre 2026' })).toBeInTheDocument()
      expect(within(list).getByRole('option', { name: 'Sin clase' })).toHaveAttribute(
        'aria-selected',
        'true',
      )
    })

    it('puts the chosen class in the field and warns of the date', async () => {
      vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 9, 14, 21, 15) })
      const { user, dialog } = await openSheet()

      await choose(user, new RegExp(THURSDAY))

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
      expect(within(dialog).getByText(THURSDAY)).toBeInTheDocument()
      expect(within(dialog).getByText('jue 8 oct · 19:30–20:28')).toBeInTheDocument()
      expect(
        within(dialog).getByText(
          'Se apuntará hoy a las 21:15, después de que terminara la clase. Aparecerá marcada así en ella.',
        ),
      ).toBeInTheDocument()
      expect(await change()).toHaveFocus()
      expect(await change()).toHaveAccessibleName(`Cambiar la clase, ahora: ${THURSDAY}`)
    })

    it('sends the class chosen, keeps it after saving and forgets it when the sheet is closed', async () => {
      const { registrations, onRequest } = capture()
      server.use(entriesHandlers.registered(onRequest))
      const { user, dialog } = await openSheet()
      await choose(user, /Clase con Sarah/)

      await save(user)

      await screen.findByText('Guardada en la clase. Ya puedes apuntar la siguiente.')
      expect(registrations[0]?.body.classSession).toEqual({ id: 'sarah' })
      expect(screen.getByLabelText('Lo que dije')).toHaveValue('')
      expect(within(dialog).getByText('Clase con Sarah')).toBeInTheDocument()

      await user.click(
        within(dialog).getByRole('button', {
          name: viewport === 'desktop' ? 'Cancelar' : 'Cerrar',
        }),
      )
      await user.click(screen.getByRole('button', { name: 'Nueva entrada' }))

      expect(within(dialog).getByText('Sin clase')).toBeInTheDocument()
      expect(within(dialog).queryByText('Clase con Sarah')).not.toBeInTheDocument()
    })

    it('can go back to no class', async () => {
      const { registrations, onRequest } = capture()
      server.use(entriesHandlers.registered(onRequest))
      const { user } = await openSheet()
      await choose(user, /Clase con Sarah/)

      await choose(user, 'Sin clase')
      await save(user)

      await screen.findByText('Guardada. Ya puedes apuntar la siguiente.')
      expect(registrations[0]?.body).not.toHaveProperty('classSession')
    })

    it('does not show the date warning without a class', async () => {
      const { dialog } = await openSheet()

      await within(dialog).findByText('Sin clase')

      expect(within(dialog).queryByText(/Se apuntará hoy/)).not.toBeInTheDocument()
    })
  })

  describe('the selector', () => {
    it('loads more classes below, in their month, until there are no more', async () => {
      const many = Array.from({ length: 21 }, (_, index) =>
        classSessionOverview({
          session: classSession({
            id: `class-${index.toString()}`,
            title: `Clase ${index.toString()}`,
            startedAt: at(9, 1, 10, 0),
            endedAt: at(9, 1, 11, 0),
          }),
        }),
      )
      server.use(classSessionHandlers.list(many))
      const { user } = await openSheet()
      await user.click(await change())
      expect(await screen.findAllByRole('option')).toHaveLength(21 + newClass.length)

      await user.click(screen.getByRole('button', { name: 'Ver clases anteriores' }))

      await waitFor(() => {
        expect(screen.getAllByRole('option')).toHaveLength(22 + newClass.length)
      })
      expect(within(screen.getByRole('listbox')).getAllByRole('group')).toHaveLength(1)
      expect(
        screen.queryByRole('button', { name: 'Ver clases anteriores' }),
      ).not.toBeInTheDocument()
    })

    it('keeps what was loaded when the next page fails and offers to retry', async () => {
      const many = Array.from({ length: 21 }, (_, index) =>
        classSessionOverview({
          session: classSession({
            id: `class-${index.toString()}`,
            title: `Clase ${index.toString()}`,
          }),
        }),
      )
      server.use(classSessionHandlers.listPageUnavailable(1), classSessionHandlers.list(many))
      const { user } = await openSheet()
      await user.click(await change())
      await screen.findAllByRole('option')

      await user.click(screen.getByRole('button', { name: 'Ver clases anteriores' }))

      expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
      expect(screen.getAllByRole('option')).toHaveLength(21 + newClass.length)
    })

    it('says there are no classes, and still lets choose no class', async () => {
      server.use(classSessionHandlers.listEmpty())
      const { user } = await openSheet()

      await user.click(await change())

      expect(await screen.findByText('Aún no tienes clases anteriores.')).toBeInTheDocument()
      expect(screen.getByRole('option', { name: 'Sin clase' })).toBeInTheDocument()
    })

    it('shows the failure and then the classes after retrying', async () => {
      let failing = true
      server.use(
        classSessionHandlers.list(() => {
          if (failing) throw new Error('offline')
          return past
        }),
      )
      const { user } = await openSheet()
      await user.click(await change())
      expect(await screen.findByText('No se han podido cargar las clases.')).toBeInTheDocument()
      expect(screen.getByRole('option', { name: 'Sin clase' })).toBeInTheDocument()

      failing = false
      await user.click(screen.getByRole('button', { name: 'Reintentar' }))

      expect(await screen.findByRole('option', { name: /Clase con Sarah/ })).toBeInTheDocument()
    })

    it('shows placeholders while the classes load', async () => {
      server.use(classSessionHandlers.listPending())
      const { user } = await openSheet()

      await user.click(await change())

      expect(await screen.findByText('Cargando las clases…')).toBeInTheDocument()
      expect(screen.getByRole('option', { name: 'Sin clase' })).toBeInTheDocument()
    })

    it('moves with the arrows and chooses with Enter', async () => {
      const { user } = await openSheet()
      await user.click(await change())
      await screen.findByRole('option', { name: /Clase con Sarah/ })
      expect(screen.getByRole('option', { name: 'Sin clase' })).toHaveFocus()

      await user.keyboard('{ArrowDown}')
      expect(screen.getByRole('option', { name: /Clase con Sarah/ })).toHaveFocus()
      await user.keyboard('{End}')
      expect(screen.getByRole('option', { name: /Clase de repaso/ })).toHaveFocus()
      await user.keyboard(`{Home}${'{ArrowDown}'.repeat(1 + newClass.length)}{Enter}`)

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
      expect(screen.getByText('Clase con Sarah')).toBeInTheDocument()
    })

    it('closes with Escape without changing anything and gives the focus back', async () => {
      const { user, dialog } = await openSheet()
      await user.click(await change())
      await screen.findByRole('option', { name: /Clase con Sarah/ })

      await user.keyboard('{Escape}')

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
      expect(screen.getByRole('dialog', { name: 'Nueva entrada' })).toBeInTheDocument()
      expect(within(dialog).getByText('Sin clase')).toBeInTheDocument()
      expect(await change()).toHaveFocus()
    })
  })

  describe('with a class in progress', () => {
    beforeEach(() => {
      server.use(classSessionHandlers.active(inProgress))
    })

    it('shows the class fixed, without "Cambiar", and sends no classSession', async () => {
      const { registrations, onRequest } = capture()
      server.use(entriesHandlers.registered(onRequest, inProgress.id))
      const { user, dialog } = await openSheet()

      expect(await within(dialog).findByText('Clase en curso')).toBeInTheDocument()
      expect(within(dialog).getByText('En curso')).toBeInTheDocument()
      expect(
        within(dialog).getByRole('img', {
          name: 'No se puede cambiar mientras la clase esté en curso',
        }),
      ).toBeInTheDocument()
      expect(
        within(dialog).getByText(
          'Mientras la clase esté en curso, lo que apuntes se guarda en ella.',
        ),
      ).toBeInTheDocument()
      expect(within(dialog).queryByRole('button', { name: /Cambiar/ })).not.toBeInTheDocument()
      await save(user)

      expect(
        await screen.findByText('Guardada en la clase. Ya puedes apuntar la siguiente.'),
      ).toBeInTheDocument()
      expect(registrations[0]?.body).not.toHaveProperty('classSession')
    })
  })
})
