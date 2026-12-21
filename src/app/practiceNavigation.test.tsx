import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import {
  ACTIVE_CLASS_SESSION_PATH,
  classSession,
  classSessionEntries,
  classSessionHandlers,
  classSessionSummary,
} from '@/features/class-sessions'
import { entriesHandlers, entry } from '@/features/entries'
import { practiceHandlers, practiceSummary } from '@/features/practice'
import { tagsHandlers } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

function serve() {
  server.use(
    authHandlers.signedIn(),
    classSessionHandlers.none(),
    classSessionHandlers.listEmpty(),
    tagsHandlers.list(),
    entriesHandlers.pendingCount(0),
    entriesHandlers.listEmpty(),
  )
}

const testsLink = (name: string) =>
  within(screen.getByRole('navigation', { name: 'Principal' })).getByRole('link', { name })

describe('the review reminder in the navigation', () => {
  it.each(['mobile', 'desktop'] as const)(
    'announces Tests as «te toca repasar» from Registros on %s',
    async (viewport) => {
      setViewport(viewport)
      serve()
      server.use(practiceHandlers.summary())
      renderRoutes(routes, '/')

      const link = await screen.findByRole('link', { name: 'Tests, te toca repasar' })
      expect(link.querySelector('[aria-hidden="true"]:not(svg)')).not.toBeNull()
    },
  )

  it('shows nothing when it is not time to review', async () => {
    serve()
    server.use(practiceHandlers.noReminder())
    const { queryClient } = renderRoutes(routes, '/')

    await screen.findByRole('navigation', { name: 'Principal' })
    await waitFor(() => {
      expect(queryClient.isFetching()).toBe(0)
    })
    expect(testsLink('Tests')).toBeInTheDocument()
  })

  it('shows nothing when the summary cannot be loaded', async () => {
    serve()
    server.use(practiceHandlers.serverError())
    const { queryClient } = renderRoutes(routes, '/')

    await screen.findByRole('navigation', { name: 'Principal' })
    await waitFor(() => {
      expect(queryClient.isFetching()).toBe(0)
    })
    expect(testsLink('Tests')).toBeInTheDocument()
  })

  it('goes away when a class starts and the server stops asking for the review', async () => {
    setViewport('mobile')
    serve()
    let classStarted = false
    server.use(
      practiceHandlers.summary({}, () => undefined),
      classSessionHandlers.startAccepted(() => {
        classStarted = true
        server.use(practiceHandlers.noReminder())
      }),
    )
    renderRoutes(routes, '/clases')
    expect(await screen.findByRole('link', { name: 'Tests, te toca repasar' })).toBeInTheDocument()

    await userEvent.click(await screen.findByRole('button', { name: 'Empezar clase' }))
    const sheet = await screen.findByRole('dialog', { name: 'Empezar clase' })
    await userEvent.click(within(sheet).getByRole('button', { name: 'Empezar clase' }))

    await waitFor(() => {
      expect(testsLink('Tests')).toBeInTheDocument()
    })
    expect(classStarted).toBe(true)
  })

  it('appears when finishing a class makes it time to review', async () => {
    setViewport('desktop')
    serve()
    const inProgress = classSession({ title: 'Clase con Sarah' })
    const finished = { ...inProgress, endedAt: new Date().toISOString() }
    server.use(
      practiceHandlers.noReminder(),
      classSessionHandlers.active(inProgress),
      classSessionHandlers.entries(inProgress.id, classSessionEntries([entry()])),
      classSessionHandlers.summary(inProgress.id, classSessionSummary({ session: finished })),
      classSessionHandlers.finishAccepted(finished, () => {
        server.use(classSessionHandlers.none(), practiceHandlers.summary())
      }),
    )
    const { router } = renderRoutes(routes, '/')
    await act(() => router.navigate(ACTIVE_CLASS_SESSION_PATH))
    const person = userEvent.setup()

    await person.click(await screen.findByRole('button', { name: 'Finalizar' }))
    await person.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Finalizar' }),
    )

    expect(await screen.findByRole('link', { name: 'Tests, te toca repasar' })).toBeInTheDocument()
  })

  it('updates the figures of Tests when an entry is registered from the new entry button', async () => {
    setViewport('desktop')
    serve()
    let total = 18
    server.use(
      http.get('/api/practice/summary', () =>
        HttpResponse.json(practiceSummary({ dueEntries: total, newEntries: total - 12 })),
      ),
      http.post('/api/entries', () => {
        total = 19
        return HttpResponse.json(entry(), { status: 201 })
      }),
    )
    renderRoutes(routes, '/tests')
    expect(await screen.findByRole('heading', { name: '18 para repasar' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Nueva entrada' }))
    await userEvent.type(screen.getByLabelText('Lo que dije'), 'I have 30 years')
    await userEvent.type(screen.getByLabelText('Cómo se dice'), 'I am 30 years old')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByRole('heading', { name: '19 para repasar' })).toBeInTheDocument()
  })
})
