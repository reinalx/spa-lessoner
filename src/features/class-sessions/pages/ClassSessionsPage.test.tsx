import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { revealObserved } from '@/shared/test/intersectionObserver'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import {
  classSession,
  classSessionHandlers,
  classSessionOverview,
} from '../testing/classSessionHandlers'
import { ClassSessionsPage } from './ClassSessionsPage'

const overviewOn = (month: number, day: number, title: string | null = null) =>
  classSessionOverview({
    session: classSession({
      id: crypto.randomUUID(),
      title,
      startedAt: new Date(2026, month - 1, day, 18, 0).toISOString(),
      endedAt: new Date(2026, month - 1, day, 19, 5).toISOString(),
    }),
  })

const october = [
  overviewOn(10, 13, 'Clase con Sarah'),
  overviewOn(10, 8),
  overviewOn(10, 6),
  overviewOn(10, 1),
]
const september = [overviewOn(9, 29), overviewOn(9, 22)]
const manyClasses = Array.from({ length: 45 }, (_, index) => overviewOn(10, 28 - (index % 28)))

function renderPage() {
  return renderRoutes(
    [
      { path: '/clases', element: <ClassSessionsPage /> },
      { path: '/clases/:id', element: <p>Detalle</p> },
    ],
    '/clases',
  )
}

const textOf = (elements: HTMLElement[]) => elements.map((element) => element.textContent)

describe('ClassSessionsPage', () => {
  it('groups the classes by month, most recent first, with the total of each month', async () => {
    server.use(classSessionHandlers.list([...october, ...september]))

    renderPage()

    await screen.findByRole('heading', { name: 'Octubre 2026 · 4 clases' })
    expect(textOf(screen.getAllByRole('heading', { level: 2 }))).toEqual([
      'Octubre 2026 · 4 clases',
      'Septiembre 2026 · 2 clases',
    ])
    expect(textOf(screen.getAllByRole('heading', { level: 3 }))).toEqual([
      'Clase con Sarah',
      'Clase del jue 8 oct',
      'Clase del mar 6 oct',
      'Clase del jue 1 oct',
      'Clase del mar 29 sept',
      'Clase del mar 22 sept',
    ])
  })

  it('shows a table from 900 px', async () => {
    setViewport('desktop')
    server.use(classSessionHandlers.list([...october, ...september]))

    renderPage()

    expect(await screen.findByRole('table', { name: 'Tus clases' })).toBeInTheDocument()
    expect(screen.getByText('Octubre 2026 · 4 clases')).toBeInTheDocument()
    expect(screen.getByText('Septiembre 2026 · 2 clases')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument()
  })

  it('opens a class from its card', async () => {
    server.use(classSessionHandlers.list(october))
    renderPage()

    await userEvent.setup().click(await screen.findByRole('link', { name: 'Clase con Sarah' }))

    expect(await screen.findByText('Detalle')).toBeInTheDocument()
  })

  describe('loading by pages', () => {
    it('loads the next page when the end of the list is reached, and none after the last one', async () => {
      const pages: string[] = []
      server.use(
        classSessionHandlers.list(manyClasses, (query) => pages.push(query.get('page') ?? '')),
      )
      renderPage()
      await screen.findByRole('heading', { name: 'Octubre 2026 · 45 clases' })
      expect(screen.getAllByRole('link')).toHaveLength(20)

      revealObserved()
      await waitFor(() => {
        expect(screen.getAllByRole('link')).toHaveLength(40)
      })
      revealObserved()
      await waitFor(() => {
        expect(screen.getAllByRole('link')).toHaveLength(45)
      })
      revealObserved()

      expect(pages).toEqual(['0', '1', '2'])
      expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(1)
    })

    it('keeps the total of the server in the header of a month that is half loaded', async () => {
      server.use(classSessionHandlers.list(manyClasses))

      renderPage()

      expect(await screen.findByText('Octubre 2026 · 45 clases')).toBeInTheDocument()
      expect(screen.getAllByRole('link')).toHaveLength(20)
    })

    it('keeps what is loaded and offers a retry when the next page fails', async () => {
      server.use(
        classSessionHandlers.listPageUnavailable(1),
        classSessionHandlers.list(manyClasses),
      )
      renderPage()
      await screen.findAllByRole('link')

      revealObserved()

      expect(await screen.findByText('No se han podido cargar más clases.')).toBeInTheDocument()
      expect(screen.getAllByRole('link')).toHaveLength(20)

      server.resetHandlers(classSessionHandlers.list(manyClasses))
      await userEvent.setup().click(screen.getByRole('button', { name: 'Reintentar' }))

      await waitFor(() => {
        expect(screen.getAllByRole('link')).toHaveLength(40)
      })
      expect(screen.queryByText('No se han podido cargar más clases.')).not.toBeInTheDocument()
    })

    it('does not ask again by itself after a failure', async () => {
      let requests = 0
      server.use(
        classSessionHandlers.listPageUnavailable(1),
        classSessionHandlers.list(manyClasses, () => requests++),
      )
      renderPage()
      await screen.findAllByRole('link')
      revealObserved()
      await screen.findByText('No se han podido cargar más clases.')

      revealObserved()

      expect(requests).toBe(1)
    })
  })

  describe('states', () => {
    it('shows skeletons announced to screen readers while there is nothing to show', async () => {
      server.use(classSessionHandlers.listPending())

      renderPage()

      expect(await screen.findByText('Cargando tus clases…')).toBeInTheDocument()
      expect(screen.queryByRole('link')).not.toBeInTheDocument()
    })

    it('shows skeleton cards while loading at 390 px', async () => {
      server.use(classSessionHandlers.listPending())

      renderPage()

      expect(await screen.findByText('Cargando tus clases…')).toBeInTheDocument()
      expect(screen.queryByRole('columnheader', { hidden: true })).not.toBeInTheDocument()
    })

    it('shows the table headers with skeleton rows while loading at 1280 px', async () => {
      setViewport('desktop')
      server.use(classSessionHandlers.listPending())

      renderPage()

      expect(await screen.findByText('Cargando tus clases…')).toBeInTheDocument()
      expect(
        screen.getAllByRole('columnheader', { hidden: true }).map((header) => header.textContent),
      ).toEqual(['Fecha', 'Clase', 'Duración', 'Errores', 'Mejoras', 'Pendientes'])
      expect(screen.getAllByRole('row', { hidden: true })).toHaveLength(4)
    })

    it('keeps the classes in view while it refreshes', async () => {
      server.use(classSessionHandlers.list(october))
      const { queryClient } = renderPage()
      await screen.findByRole('link', { name: 'Clase con Sarah' })
      server.use(classSessionHandlers.listPending())

      void queryClient.invalidateQueries({ queryKey: ['class-sessions'] })

      await waitFor(() => {
        expect(queryClient.isFetching()).toBe(1)
      })
      expect(screen.queryByText('Cargando tus clases…')).not.toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Clase con Sarah' })).toBeInTheDocument()
    })

    it('says there are no classes yet', async () => {
      server.use(classSessionHandlers.listEmpty())

      renderPage()

      expect(await screen.findByRole('heading', { name: 'Aún no tienes clases' })).toBeVisible()
      expect(screen.queryByRole('table')).not.toBeInTheDocument()
    })

    it('shows the failure and asks again on retry', async () => {
      server.use(classSessionHandlers.listUnavailable())
      renderPage()
      expect(
        await screen.findByRole('heading', { name: 'No se han podido cargar tus clases.' }),
      ).toBeVisible()

      server.resetHandlers(classSessionHandlers.list(october))
      await userEvent.setup().click(screen.getByRole('button', { name: 'Reintentar' }))

      expect(await screen.findByRole('link', { name: 'Clase con Sarah' })).toBeInTheDocument()
      expect(screen.queryByText('No se han podido cargar tus clases.')).not.toBeInTheDocument()
    })
  })
})
