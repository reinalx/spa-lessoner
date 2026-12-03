import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import {
  ACTIVE_CLASS_SESSION_PATH,
  classSession,
  classSessionEntries,
  classSessionHandlers,
  classSessionPath,
  classSessionSummary,
} from '@/features/class-sessions'
import { entry } from '@/features/entries'
import { tagsHandlers } from '@/features/tags'
import { setReducedMotion } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { setViewport } from '@/shared/test/matchMedia'
import { server } from '@/shared/test/server'
import { routes } from './router'

const startedAt = new Date(2026, 9, 13, 18, 0).toISOString()
const endedAt = new Date(2026, 9, 13, 19, 5).toISOString()
const inProgress = classSession({ title: 'Clase con Sarah', note: 'Passive voice', startedAt })
const finished = { ...inProgress, endedAt }

function serveAClassThatCanBeFinished() {
  const list = [entry({ classSessionId: inProgress.id })]
  server.use(
    authHandlers.signedIn(),
    tagsHandlers.list(),
    classSessionHandlers.active(inProgress),
    classSessionHandlers.entries(inProgress.id, classSessionEntries(list)),
    classSessionHandlers.summary(
      inProgress.id,
      classSessionSummary({
        session: finished,
        entryCount: 1,
        errorCount: 1,
        pendingCount: 1,
      }),
    ),
    classSessionHandlers.finishAccepted(finished, () => {
      server.use(classSessionHandlers.none())
    }),
  )
}

describe('finishing the class inside the app', () => {
  it('ends on the summary of the class, without going through Clases', async () => {
    setViewport('desktop')
    serveAClassThatCanBeFinished()
    const visited: string[] = []
    const { router } = renderRoutes(routes, '/')
    router.subscribe((state) => visited.push(state.location.pathname))
    await act(() => router.navigate(ACTIVE_CLASS_SESSION_PATH))
    const person = userEvent.setup()

    await person.click(await screen.findByRole('button', { name: 'Finalizar' }))
    await person.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Finalizar' }),
    )

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Clase con Sarah' }),
    ).toBeInTheDocument()
    expect(screen.getByText('mar 13 oct · 18:00–19:05 · 1 h 05 min')).toBeInTheDocument()
    expect(screen.getByText('Clase finalizada a las 19:05')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(classSessionPath(inProgress.id))
    expect(visited).not.toContain('/clases')
    expect(screen.getByRole('link', { name: 'Clases' })).toHaveAttribute('aria-current', 'page')
    expect(await screen.findByRole('button', { name: /Empezar clase/ })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)

    await act(() => router.navigate(-1))

    expect(router.state.location.pathname).toBe('/')
  })

  it('opens the summary of a past class from its address, with Clases marked', async () => {
    setViewport('desktop')
    server.use(
      authHandlers.signedIn(),
      tagsHandlers.list(),
      classSessionHandlers.none(),
      classSessionHandlers.entries(inProgress.id, classSessionEntries()),
      classSessionHandlers.summary(inProgress.id, classSessionSummary({ session: finished })),
    )

    renderRoutes(routes, classSessionPath(inProgress.id))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Clase con Sarah' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Clases' })).toHaveAttribute('aria-current', 'page')
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Empezar clase/ })).toBeInTheDocument()
    })
  })
})

describe('finishing the class with motion', () => {
  it('lets the dialog fade out when the class goes on', async () => {
    serveAClassThatCanBeFinished()
    const { router } = renderRoutes(routes, '/')
    await act(() => router.navigate(ACTIVE_CLASS_SESSION_PATH))
    const person = userEvent.setup()
    await person.click(await screen.findByRole('button', { name: 'Finalizar' }))
    const dialog = await screen.findByRole('alertdialog')

    // The app splash only lets go of the screen with reduced motion.
    act(() => {
      setReducedMotion(false)
    })
    await person.click(within(dialog).getByRole('button', { name: 'Seguir en clase' }))

    expect(dialog).toHaveAttribute('data-closing')
    await waitFor(() => {
      expect(dialog).not.toBeInTheDocument()
    })
  })
})
