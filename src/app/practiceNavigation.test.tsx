import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSessionHandlers } from '@/features/class-sessions'
import { entriesHandlers } from '@/features/entries'
import { practiceHandlers } from '@/features/practice'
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
})
